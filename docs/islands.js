// Positions are illustrative. Every line and count comes from the ZAAD exhibit.
(() => {
  const get = id => document.getElementById(id)
  const button = get('join')
  const figure = get('network')
  function render(shared) {
    const run = planner.frontier(shared ? 825 : null)
    const centers = run.rows.slice(0,3).map((row,i) => [260+(i-1)*169,shared ? 95 : 141])
    const points = run.labels.map((_,i) => {
      const [x,y] = centers[Math.floor(i/2)]
      return [x+(i%2 ? 41 : -41),y+32]
    })
    const links = run.edges.filter(e=>e.row<3).map(({row,column})=>{
      const [x,y]=centers[row]
      return `<path d="M${x} ${y-27}L${points[column].join(' ')}"/>`
    })
    get('islands').innerHTML = centers.map(([x,y],i) =>
      `<circle cx="${x}" cy="${y}" r="77"/>${links[i*2]}${links[i*2+1]}
       <rect x="${x-20}" y="${y-47}" width="40" height="40" rx="6"/>
       <text x="${x}" y="${y-20}">${run.rows[i].label}</text>`).join('')
    get('variables').innerHTML = points.map(([x,y],i) =>
      `<circle cx="${x}" cy="${y}" r="20"/><text x="${x}" y="${y+7}">${i%2?'U':'P'}</text>`).join('')
    get('cashEdges').innerHTML = run.edges.map(({row,column}) => {
      const [x,y]=points[column]
      return row===3 ? `<path d="M${x} ${y} C${x} 202 260 175 260 245"/>` : ''
    }).join('')
    figure.classList.toggle('shared',shared)
    get('stats').textContent = run.count+' group'+(run.count===1?'':'s')+' · '+run.tried.toLocaleString('en-US')+' combinations checked'
    get('reason').textContent = shared ? 'Four choices for each of six variables. Only '+run.plans.length+' plans fit the budget.' : 'Four choices per variable (0–3 lots). Check 4 × 4 pairs per group, then combine valid pairs into '+run.plans.length+' plans.'
    button.textContent = shared ? 'Remove budget' : 'Share budget'
    button.setAttribute('aria-pressed',String(shared))
    button.hidden=false
  }
  button.onclick = () => render(!figure.classList.contains('shared'))
  render(false)
})()
