# Rad AlZubi

**Full-stack software engineer** · TypeScript, React, Python, PostgreSQL · New York City roles

I co-founded [Tallam](https://tallamlms.com/), where I build tools for professors and students. I also make software for editing video captions, publishing posts and booking rides in Arabic and English.

[Portfolio](https://radalzubi.github.io/radalzubi/) · [Engineering notes](https://radalzubi.github.io/radalzubi/engineering.html) · [LinkedIn](https://www.linkedin.com/in/rad-alzubi/) · [Personal email](mailto:rad.alzubi2005@gmail.com) · [Purdue email](mailto:alzubi@purdue.edu) · [(312) 900-2705](tel:+13129002705)

## [Caption desk ↗](https://radalzubi.github.io/radalzubi/cut/)

I had nine films to caption. Editing timestamps in a text file made it hard to hear where a sentence ended. In Caption desk, you can loop a phrase, drag its edges on the waveform and download the revised subtitles. Your video stays in your browser.

[Try a film](https://radalzubi.github.io/radalzubi/cut/?film=tallam) · [How I draw the waveform](docs/cut/wave.mjs) · [Unicode editing tests](docs/cut/captions.test.mjs) · [Offline browser test](verify_captions.py)

## Web and mobile

<p align="center">
  <a href="https://radalzubi.github.io/radalzubi/previews/?project=tallam"><img src="docs/previews/tallam.jpg" width="63%" alt="Tallam test course letting a student hold one variable constant"></a>
  <a href="https://github.com/radalzubi/Wasel-MVP"><img src="showcase/wasel-offer.jpg" width="16%" alt="Wasel driver receiving a trip offer"></a>
  <a href="https://github.com/radalzubi/Wasel-MVP"><img src="showcase/wasel-trip.jpg" width="16%" alt="Wasel rider following pickup on a map"></a>
</p>

**[Tallam](TALLAM.md)** · A professor can allow a hint while withholding the answer. After speaking with 30+ professors, I built course controls and retrieval over approved readings in Next.js, TypeScript and PostgreSQL. [Watch a student check the source](https://radalzubi.github.io/radalzubi/previews/?project=tallam) or [test the same answer with three different conversations](https://github.com/radalzubi/tutor-evals#ab-testing-lesson).

**[Wasel](https://github.com/radalzubi/Wasel-MVP)** · I built two React Native apps for riders and drivers. A rider can request a trip in Arabic while the driver uses English. My TypeScript dispatch service stores the offer deadline in PostgreSQL so a restart preserves the time remaining. [Watch the walkthrough](https://radalzubi.github.io/radalzubi/previews/?project=wasel) · [Race two requests](https://radalzubi.github.io/radalzubi/engineering.html#booking)

## What happens when a request fails?

**[Workspace Signal](https://github.com/radalzubi/workspace-signal)** · A worker can lose its connection after the provider accepts a post. I changed the publishing service to save a hold before it sends anything. Two workers racing to publish the same item made one request to a simulated provider. [Inspect the PostgreSQL test](https://github.com/radalzubi/workspace-signal/blob/4b87092299566b5867fb6a408e9051c96d78e44e/tests/test_publication_delivery.py#L135-L205) · [Read the trade-off](https://radalzubi.github.io/radalzubi/engineering.html#publishing)

**[ZAAD](https://zaadsupply.com/)** · I built the Next.js workspace and FastAPI backend used by three distributors. One workspace crashed after sign-in even though every API request returned 200. Two different report layouts shared a version number. I guarded the React component, kept the PDF available and wrote a test for both layouts. [Production incident](https://github.com/radalzubi/harvestmind/pull/100) · [My follow-up correction](https://github.com/radalzubi/harvestmind/pull/101) · [Reproduce the crash](https://radalzubi.github.io/radalzubi/engineering.html#reports)

> “Can you walk me through the last time this went wrong?”

That’s my favorite way to start a conversation with a user. I graduated from Purdue in industrial engineering in December 2026 and led software development on a [six-person project](https://github.com/radalzubi/332-Group-4). I use AI coding tools and take responsibility for design, testing and release decisions.

<details>
<summary>More engineering projects and original demos</summary>

- [Workspace Signal](https://github.com/radalzubi/workspace-signal) · [See the dashboard](https://radalzubi.github.io/radalzubi/previews/?project=workspace) and [reproduce a form bug](https://github.com/radalzubi/workspace-signal/blob/4b87092299566b5867fb6a408e9051c96d78e44e/docs/ANALYTICS.md) that showed an $84.30 loss beside a zero ad cost.
- [Metropolis](https://radalzubi.github.io/radalzubi/metropolis/trip.html) · A shorter queue limit gets one rider to work sooner but costs 82 more people their trip. [Try a bridge closure](https://radalzubi.github.io/radalzubi/metropolis/index.html#scenario=Close+the+Brooklyn+Bridge+at+8am+for+six+hours&hour=8&plan=1&district=302).
- [Trial](https://radalzubi.github.io/radalzubi/trial/index.html#reserveLedger) · Race two invoices against one $800 delivery. Stop the winning worker and retry its claim.
- [Imprint](https://radalzubi.github.io/radalzubi/imprint/index.html) · Teach a payment rule from partial shipments and [test it on another customer](https://radalzubi.github.io/radalzubi/trial/index.html#holdout).
- [Hindsight](https://radalzubi.github.io/radalzubi/hindsight/index.html) · Make a hiring decision before the jobs report changes twice.

### Product links

- [Tallam](https://tallamlms.com/) · November 2026 to present · [Design](TALLAM.md) · [Tutor evaluations](https://github.com/radalzubi/tutor-evals) · [Organization](https://github.com/talam-edu)
- [ZAAD](https://zaadsupply.com/) · Indiana, October 2025 to October 2026 · [Model](ZAAD.md) · [Source](https://github.com/radalzubi/harvestmind) · [Purchasing experiment](https://github.com/radalzubi/commitment-lab)
- [Wasel market simulation](https://github.com/radalzubi/wasel-sim) · [ZAAD retry test](https://github.com/radalzubi/harvestmind/blob/main/tests/integration/test_shadow_comparison_api.py#L58-L68) · [Plan an order](https://radalzubi.github.io/radalzubi/zaad/index.html)
- [Original portfolio](https://rad-alzubi.snugcactus.chatgpt.site)
- [Metropolis shuttle](https://rad-alzubi.snugcactus.chatgpt.site/metropolis/) · [Planner](https://github.com/radalzubi/metropolis) · [Ferry test](https://github.com/radalzubi/metropolis/blob/main/EXTERNAL.md)
- [Hindsight memo](https://rad-alzubi.snugcactus.chatgpt.site/hindsight/) · [Evidence engine](https://github.com/radalzubi/hindsight) · [Revisions](https://github.com/radalzubi/hindsight/blob/main/EXTERNAL.md)
- [Imprint studio](https://rad-alzubi.snugcactus.chatgpt.site/imprint/) · [Rule search](https://github.com/radalzubi/imprint) · [Lessons](https://github.com/radalzubi/imprint/blob/main/vendor_lessons.py)
- [Trial replay](https://rad-alzubi.snugcactus.chatgpt.site/trial/) · [Replay engine](https://github.com/radalzubi/trial) · [Quantity checks](https://github.com/radalzubi/trial/blob/main/EXTERNAL.md)

### Earlier work and tools

[Explore seven worked examples](https://radalzubi.github.io/radalzubi/previews/examples.html) · Change the driver ranking, replay an inflation forecast or change a purchasing policy.

- [Personal Quant](https://github.com/radalzubi/personal-quant) · forecast replay
- [Wasel prototype](https://github.com/radalzubi/wasel-prototype)
- [Gulf Property Alpha](https://github.com/radalzubi/gulf-property-alpha) · [Nasdaq News Dashboard](https://github.com/radalzubi/nasdaq-news-dashboard)
- [Agri-AI](https://github.com/radalzubi/Agri-AI) · [Watch the crop planner](https://radalzubi.github.io/radalzubi/previews/?project=agri)

</details>
