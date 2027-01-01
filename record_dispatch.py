"""Reproduce the four public dispatch outcomes in a fresh, socket-only cluster.

Requires the Wasel-MVP checkout at the paths below and local PostgreSQL tools.
Does not accept a database URL or reuse an existing PostgreSQL cluster.
"""
import argparse
from hashlib import sha256
import json
import os
from pathlib import Path
import select
import subprocess as sp
from tempfile import TemporaryDirectory
import time

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / 'docs/wasel/outcomes.js'
# Wasel-MVP 9b7bef52d95d3bd0faebb24cf6b8280aecb9b43b
FILES = {
    'tests/dispatch.sql': 'cff2b36e3b084183d209aee941aeddd9f1e667b11e6149f9df1459b93863234f',
    'supabase/migrations/016_dispatch.sql': 'd54ef330eabc341fda77de27ff757d31e9aace20d6f6a22e6bbdce9adbfe4456',
}
EXPECTED = {
    'commit':   ('busy',      'dispatching', 'A', ['pending']),
    'rollback': ('offered',   'dispatching', 'B', ['pending']),
    'expire':   ('offered',   'dispatching', 'B', ['expired', 'pending']),
    'fifth':    ('cancelled', 'cancelled',   None, ['declined'] * 4 + ['expired']),
}


def record(env, path):
    psql = ['psql','-XqAt','-v','ON_ERROR_STOP=1']
    sp.run(psql + ['-f', str(path / 'tests/dispatch.sql')], env=env, check=True, timeout=20)

    def sql(statement):
        return sp.check_output(psql + ['-c', statement], env=env, text=True, timeout=5).strip()

    def compete(case):
        trip, gold, silver = sql('select gen_random_uuid(),gen_random_uuid(),gen_random_uuid()').split('|')
        sql(f"insert into trips(id) values('{trip}'); insert into drivers(id) values('{gold}'),('{silver}')")
        if case == 'fifth':
            sql(f"""with d as (insert into drivers(id) select gen_random_uuid()
                     from generate_series(1,4) returning id)
                     insert into trip_offers(trip_id, driver_id, status)
                     select '{trip}',id,'declined' from d""")
        a = sp.Popen(psql, env=dict(env,PGAPPNAME='offer_a'), stdin=sp.PIPE, stdout=sp.PIPE, text=True)
        try:
            a.stdin.write(f"""begin; set role service_role;
                select advance_dispatch('{trip}','{gold}',0.725)->>'state';\n""")
            a.stdin.flush()
            if not select.select([a.stdout], [], [], 6)[0] or a.stdout.readline().strip() != 'offered':
                raise RuntimeError('Worker A did not create a tentative offer')
            statement = f"set role service_role; select advance_dispatch('{trip}','{silver}',0.685)->>'state';"
            with sp.Popen(psql+['-c', statement], env=dict(env,PGAPPNAME='offer_b'), stdout=sp.PIPE, text=True) as b:
                # Check the actual lock owner, not just an arbitrary delay.
                try:
                    until = time.monotonic() + 5
                    while sql("""select count(*) from pg_stat_activity b join pg_stat_activity a
                             on a.pid=any(pg_blocking_pids(b.pid)) where b.application_name='offer_b'
                             and a.application_name='offer_a' and b.wait_event_type='Lock'""") != '1':
                        if time.monotonic() > until:
                            raise RuntimeError('B never blocked on A')
                        time.sleep(.05)
                    visible = int(sql(f"select count(*) from trip_offers where trip_id='{trip}' and status='pending'"))
                    if visible != 0:
                        raise RuntimeError('An observer saw an uncommitted offer')
                    if case in ('expire','fifth'):
                        # Wait for the database deadline. Never edit a timestamp or mock the clock.
                        a.stdin.write(f"""do $$ begin perform pg_sleep(greatest(0,
                            extract(epoch from (expires_at-clock_timestamp())) + 0.05))
                            from trip_offers where trip_id='{trip}' and status='pending'; end $$;\n""")
                    a.stdin.write('rollback;\n' if case == 'rollback' else 'commit;\n')
                    a.stdin.close()
                    if a.wait(timeout=24):
                        raise RuntimeError('Worker A transaction failed')
                    outcome = b.communicate(timeout=6)[0].strip()
                    if b.returncode:
                        raise RuntimeError('Worker B transaction failed')
                except BaseException:
                    b.kill()
                    raise
        finally:
            if a.poll() is None:
                a.kill()
                a.wait()
            a.stdout.close()
        driver = f"case driver_id when '{gold}' then 'A' when '{silver}' then 'B' end"
        state = json.loads(sql(f"""select json_build_object('trip', status,'owner',{driver},
          'offers',(select json_agg(status order by status) from trip_offers where trip_id='{trip}'),
          'pendingOwner',(select {driver} from trip_offers where trip_id='{trip}' and status='pending'))
          from trips where id='{trip}'"""))
        observed = (outcome,state['trip'],state['owner'],state['offers'])
        if observed != EXPECTED[case] or state['pendingOwner'] != state['owner']:
            raise RuntimeError(f'{case}: {observed} differs from expected {EXPECTED[case]}')
        print(case, observed)
        return dict(blocked=True, visible=visible, result=outcome, **state)

    return {key: compete(key) for key in EXPECTED}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('checkout', type=Path)
    parser.add_argument('--write',action='store_true')
    args = parser.parse_args()
    source = args.checkout.resolve() / 'backend'
    for name, digest in FILES.items():
        if sha256((source/name).read_bytes()).hexdigest() != digest:
            raise SystemExit(f'Unexpected source revision for {name}')
    bindir = sp.check_output(['pg_config','--bindir'], text=True).strip()
    with TemporaryDirectory(prefix='race-',dir='/tmp') as folder:
        env = {k:v for k,v in os.environ.items() if not k.startswith('PG')}
        env.update(PGHOST=folder, PGUSER='postgres', PGDATABASE='postgres', PGPORT='5432',
                   PATH=os.pathsep.join([env.get('RACE_BIN',bindir),env['PATH'],bindir]))
        cluster = Path(folder)/'db'
        sp.run(['initdb','-D',cluster,'--no-sync','--locale=C','--auth-local=trust',
                '--auth-host=reject','-U','postgres'], env=env, check=True)
        ctl = ['pg_ctl','-s','-D',cluster,'-w']
        try:
            sp.run(ctl+['-o',f"-c listen_addresses='' -k {folder}",'-l',folder+'/server.log','start'],
                   env=env,check=True)
        except sp.CalledProcessError:
            print(Path(folder,'server.log').read_text())
            raise
        try:
            result = record(env,source)
        finally:
            sp.run(ctl+['-m','immediate','stop'], env=env, check=True)
    code = '// Generated by record_dispatch.py with synthetic trips.\nconst recordedOffers = ' + json.dumps(result,indent=2) + ';\n'
    if args.write:
        OUTPUT.write_text(code)
        print(json.dumps(result,separators=(",", ":")))
    elif OUTPUT.read_text() != code:
        raise SystemExit('Replayed outcomes differ from the published exhibit')


if __name__ == '__main__':
    main()
