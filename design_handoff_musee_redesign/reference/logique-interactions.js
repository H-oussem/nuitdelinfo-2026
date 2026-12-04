// Logique complète de la maquette (état, scroll, portail, animations, données).
// Référence uniquement : à porter en hooks/composants React dans apps/web.
class Component extends DCLogic {
  state = { view: 'home', room: 'numerique', ex: 'le-nuage', scrollP: 0, torn: false, voyageOn: false, defisOn: false, portal: 'closed', lireOn: false, tYear: 2006, playing: false };

  componentDidMount() {
    if (this.state.portal !== 'gone') document.documentElement.style.overflow = 'hidden';
    this._onScroll = () => {
      if (this._raf) return;
      this._raf = requestAnimationFrame(() => {
        this._raf = null;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const vs = document.getElementById('voyage-steps');
        const vr = vs && vs.getBoundingClientRect(); const on = vr && vr.top < window.innerHeight * 0.8 && vr.bottom > window.innerHeight * 0.15;
        const fs = document.getElementById('fils');
        let ty = this.state.tYear;
        if (fs) { const r = fs.getBoundingClientRect(); const inner = document.getElementById('fils-inner'); const head = inner && inner.previousElementSibling ? inner.previousElementSibling.getBoundingClientRect().bottom - r.top : 0; const ih = inner ? inner.offsetHeight : 0; const st = parseFloat(getComputedStyle(inner).top) || 16; const pr = (st - r.top - head) / Math.max(1, r.height - head - ih - 72); ty = Math.round(2006 + Math.min(1, Math.max(0, pr)) * 40); }
        const ls = document.getElementById('lire-stamps'); const lr = ls && ls.getBoundingClientRect(); const lon = lr && lr.top < window.innerHeight * 0.85 && lr.bottom > window.innerHeight * 0.1;
        const db = document.getElementById('defis-branch'); const dr = db && db.getBoundingClientRect(); const don = dr && dr.top < window.innerHeight * 0.85 && dr.bottom > window.innerHeight * 0.1;
        this.setState({ defisOn: !!don, lireOn: !!lon, tYear: ty, scrollP: max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0, voyageOn: !!on });
      });
    };
    window.addEventListener('scroll', this._onScroll, { passive: true });
    this._onScroll();
  }
  componentWillUnmount() { document.documentElement.style.overflow = ''; window.removeEventListener('scroll', this._onScroll); clearInterval(this._play); }

  renderVals() {
    const G = '#0F7B63', C = '#6B4BDE';
    const roman = (n) => { const m = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let s = ''; for (const [v,r] of m) while (n >= v) { s += r; n -= v; } return s; };
    const R = [
      { id: 'numerique', name: 'Numérique', num: 'I', h: '17rem', blurb: "Du nuage aux machines qui parlent, jusqu'à une mémoire que l'on partage." },
      { id: 'sante', name: 'Santé', num: 'II', h: '17rem', blurb: 'Soigner, comprendre le vivant, réparer les corps et les esprits.' },
      { id: 'climat', name: 'Climat', num: 'III', h: '17rem', blurb: "Habiter la Terre sans l'épuiser : les gestes, les accords, les rêves." },
      { id: 'espace', name: 'Espace', num: 'IV', h: '17rem', blurb: "Lever les yeux, repartir, remonter la lumière jusqu'à ses origines." },
      { id: 'societe', name: 'Société', num: 'V', h: '17rem', blurb: 'Vivre ensemble autrement : voisins, villes, communs et hasards heureux.' },
    ];
    const S = { documented: ['Documenté', '●', '#1E6B3A'], projected: ['Projeté', '◐', '#6B4BDE'], fictional: ['Fiction', '✦', '#A02C8C'], unverified: ['Non vérifié', '?', '#A8531A'] };
    const O = { equipe: 'équipe engagée', 'concours-lepine': 'concours Lépine', 'savant-fou': 'savant un peu fou', 'hasard-heureux': 'hasard heureux', collectif: 'collectif passionné' };
    const X = [
      ['le-nuage','numerique',2006,'Le nuage s’ouvre à tous','En 2006, la puissance de calcul devient un service qu’on loue à la minute. Sans machine à acheter, une idée posée sur un clavier peut soudain atteindre le monde entier. C’est le premier maillon du fil : tout ce qui suit a besoin de ce nuage.','documented','equipe',[['Amazon Web Services (Wikipédia, en anglais)','https://en.wikipedia.org/wiki/Amazon_Web_Services','encyclopédie','3 décembre 2026']],null,null,'attention'],
      ['attention','numerique',2017,'Apprendre à prêter attention','En 2017, un article scientifique propose une architecture, le Transformer, où une machine apprend à relier chaque mot à tous les autres. Le nuage fournit la puissance ; cette idée fournit la mémoire. Les machines commencent à parler.','documented','equipe',[['Attention Is All You Need (arXiv:1706.03762)','https://arxiv.org/abs/1706.03762','article scientifique','12 juin 2017']],null,'le-nuage','le-prompt'],
      ['le-prompt','numerique',2026,'Le prompt qui nous a envoyés ailleurs','Aujourd’hui. Quelques mots tapés dans la fenêtre d’une IA obscure, et le temps s’est plié. Nous avons traversé vingt ans en une nuit. Rien ne prouve que cela s’est produit, et pourtant nous en revenons avec des souvenirs qui s’effacent.','unverified','hasard-heureux',[],['L’équipe du musée','« On a juste écrit une phrase pour voir. L’écran est devenu blanc, puis on a entendu des voix qu’on ne connaissait pas. »'],'attention','interface-invisible'],
      ['interface-invisible','numerique',2034,'L’interface qui disparaît','En 2034, on ne regarde presque plus d’écrans. La technologie se glisse dans le décor : une parole, un geste, un regard suffisent. Nous avons vu un atelier de quartier où l’on réparait ces objets au lieu de les jeter.','projected','concours-lepine',[],['Une réparatrice croisée en 2046','« Mon grand-père jetait ses écrans. Moi, je les écoute, et je leur redonne une voix. C’est ça, mon métier. »'],'le-prompt','memoire-partagee'],
      ['memoire-partagee','numerique',2046,'La mémoire partagée','En 2046, chacun peut confier un souvenir à un fonds commun et le retrouver intact, sans que personne ne le possède. C’est de là que vient ce musée : un souvenir du futur que nous essayons de retenir avant qu’il ne s’efface.','fictional','savant-fou',[],null,'interface-invisible',null],
      ['arn-messager','sante',2020,'Les vaccins à ARN messager','En quelques mois, une technique pensée pendant des décennies devient un geste de santé mondial. La médecine apprend à parler au corps dans son propre langage.','documented','equipe',[['Vaccin à ARN messager (Wikipédia, en anglais)','https://en.wikipedia.org/wiki/MRNA_vaccine','encyclopédie','3 décembre 2026']],null,null,null],
      ['accord-de-paris','climat',2015,'L’accord de Paris','Près de deux cents pays s’engagent ensemble à limiter le réchauffement. Un texte fragile, mais la preuve qu’un collectif peut regarder le futur en face.','documented','collectif',[['Accord de Paris (Wikipédia, en anglais)','https://en.wikipedia.org/wiki/Paris_Agreement','encyclopédie','3 décembre 2026']],null,null,null],
      ['regard-webb','espace',2021,'Un nouvel œil dans le ciel','Le télescope James Webb quitte la Terre pour regarder la lumière la plus ancienne. Remonter le temps devient, pour la première fois, une question d’optique.','documented','equipe',[['Télescope spatial James Webb (Wikipédia, en anglais)','https://en.wikipedia.org/wiki/James_Webb_Space_Telescope','encyclopédie','3 décembre 2026']],null,null,null],
      ['jardin-des-voisins','societe',2038,'Le jardin des voisins','Un terrain vague, une rencontre sans programme, et tout un quartier se met à cultiver, réparer et partager. Personne n’avait prévu que ce hasard changerait la façon d’habiter ensemble.','fictional','hasard-heureux',[],null,null,null],
    ].map(([id, room, year, title, text, status, origin, sources, witness, prev, next]) => ({ id, room, year, title, text, status, origin, sources, witness, prev, next }));
    const byId = Object.fromEntries(X.map((e) => [e.id, e]));
    const roomOf = (id) => R.find((r) => r.id === id);
    const tour = [];
    for (const r of R) { let c = X.find((e) => e.room === r.id && !e.prev); while (c) { tour.push(c); c = c.next ? byId[c.next] : null; } }
    const pct = (y) => (y - 2006) / 40;
    const nav = (view, patch = {}, anchor) => (e) => {
      e && e.preventDefault && e.preventDefault();
      this.setState({ view, ...patch }, () => {
        if (anchor) { const el = document.getElementById(anchor); if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 16 }); }
        else window.scrollTo({ top: 0 });
      });
    };
    const openEx = (id) => nav('oeuvre', { ex: id, room: byId[id].room });
    const openRoom = (id) => nav('salle', { room: id });
    const per = (r) => { const l = X.filter((e) => e.room === r.id); if (!l.length) return ''; const a = Math.min(...l.map((e) => e.year)), b = Math.max(...l.map((e) => e.year)); return a === b ? `${a}` : `${a} → ${b}`; };
    const cnt = (r) => { const n = X.filter((e) => e.room === r.id).length; return n === 1 ? '1 œuvre' : `${n} œuvres`; };
    const badge = (st) => ({ label: S[st][0], glyph: S[st][1], style: `display:inline-block;padding:1px 14px;border:1px solid ${S[st][2]};border-radius:999px;color:${S[st][2]};font-size:16px;font-weight:600;white-space:nowrap;background:rgba(0,0,0,.03);` });

    const { view, room: rid, ex: eid } = this.state;
    const room = roomOf(rid);
    const rooms = R.map((r) => ({ ...r, period: per(r), count: cnt(r), go: openRoom(r.id) }));
    const T = this.state.tYear;
    const lanes = R.map((r) => { const last = { up: -9, down: -9 }; return { name: r.name, chips: X.filter((e) => e.room === r.id).sort((p, q) => p.year - q.year).map((e, i) => {
      const p = pct(e.year), fut = e.year > 2026, col = fut ? C : G, shown = e.year <= T;
      const w = 0.3, ext = p < 0.12 ? [p, p + w] : p > 0.88 ? [p - w, p] : [p - w / 2, p + w / 2]; const up = ext[0] >= last.up || (ext[0] < last.down ? (last.up <= last.down) : false); last[up ? 'up' : 'down'] = ext[1];
      const blur = fut ? Math.min(2.2, (e.year - 2026) * 0.11) : 0;
      const anchor = p < 0.12 ? '0' : p > 0.88 ? '-100%' : '-50%';
      return { year: e.year, title: e.title, label: e.year + ' · ' + e.title, slot: 'fil-' + e.id, go: openEx(e.id),
        wrap: `position:absolute;left:${p * 100}%;top:0;height:84px;width:0;z-index:2;transition:opacity .5s,filter .5s,transform .5s;opacity:${shown ? (fut ? Math.max(.55, 1 - (e.year - 2026) * .02) : 1) : 0};filter:blur(${shown ? blur : 6}px);transform:scale(${shown ? 1 : .85});pointer-events:${shown ? 'auto' : 'none'};`,
        stem: `position:absolute;left:0;width:1px;background:${col};${up ? 'top:30px;height:4px;' : 'top:48px;height:4px;'}`,
        dot: `position:absolute;left:-9px;top:32px;width:18px;height:18px;border-radius:50%;background:${col};border:3px solid #F4F4EF;box-shadow:0 0 0 1px ${col},0 0 12px ${col};`,
        card: `position:absolute;${up ? 'top:2px;' : 'top:52px;'}left:0;transform:translateX(${anchor});display:flex;align-items:center;gap:8px;width:max-content;max-width:10rem;padding:4px 12px;background:#FFFFFF;border:1px ${fut ? 'dashed' : 'solid'} ${fut ? '#B9A9F2' : '#D3D8D1'};box-shadow:0 6px 14px -8px rgba(15,26,23,.35);border-radius:24px;`,
        yearStyle: `margin-right:5px;font-size:13px;font-weight:700;color:${fut ? '#5B3FD0' : '#0F7B63'};` };
    }) }; });
    const tp = pct(T), tFut = T > 2026;
    const tl = { year: T, playLabel: this.state.playing ? '❚❚ Pause' : '▶ Lecture',
      caption: T < 2026 ? 'L\'histoire, nette et sourcée' : T === 2026 ? 'Aujourd\'hui, le point de départ' : 'Souvenirs du futur, qui s\'effacent',
      readout: `font-family:'Young Serif',serif;font-size:44px;line-height:1;color:${tFut ? '#6B4BDE' : '#0F7B63'};`,
      range: `width:100%;accent-color:${tFut ? '#6B4BDE' : '#0F7B63'};height:28px;cursor:pointer;`,
      tag: `position:absolute;top:-30px;left:50%;transform:translateX(-50%);padding:2px 10px;font-family:'Young Serif',serif;font-size:18px;line-height:1.3;color:#FFFFFF;background:${tFut ? '#6B4BDE' : '#0F1A17'};white-space:nowrap;`,
      cursor: `position:absolute;left:${tp * 100}%;top:40px;bottom:30px;width:2px;margin-left:-1px;background:${tFut ? '#6B4BDE' : '#0F1A17'};box-shadow:0 0 12px ${tFut ? 'rgba(107,75,222,.6)' : 'rgba(15,26,23,.3)'};transition:left .25s;z-index:3;pointer-events:none;`,
      track: `position:absolute;left:0;top:40px;height:2px;width:${tp * 100}%;background:${tFut ? `linear-gradient(90deg,#0F7B63 0,#0F7B63 ${(0.5 / tp) * 100}%,#6B4BDE ${(0.5 / tp) * 100}%,rgba(107,75,222,.4) 100%)` : '#0F7B63'};transition:width .25s;`,
      onRange: (ev) => { clearInterval(this._play); this.setState({ tYear: Number(ev.target.value), playing: false }); },
      play: () => {
        if (this.state.playing) { clearInterval(this._play); this.setState({ playing: false }); return; }
        if (this.state.tYear >= 2046) this.setState({ tYear: 2006 });
        this.setState({ playing: true });
        this._play = setInterval(() => { const y = this.state.tYear + 1; if (y > 2046) { clearInterval(this._play); this.setState({ playing: false }); } else this.setState({ tYear: y }); }, 160);
      } };
    const lucky = X.filter((e) => e.origin === 'hasard-heureux').sort((a, b) => a.year - b.year).map((e) => ({ year: e.year, title: e.title, go: openEx(e.id) }));

    const list = X.filter((e) => e.room === rid).sort((a, b) => a.year - b.year);
    const plaques = list.map((e, i) => {
      const up = i % 2 === 0, fut = e.year > 2026, col = fut ? C : G;
      const left = `${8 + pct(e.year) * 84}%`;
      return {
        year: e.year, roman: roman(e.year), title: e.title, accent: col, badge: badge(e.status), go: openEx(e.id),
        posStyle: `position:absolute;left:${left};width:15.5rem;transform:translateX(-50%);${up ? 'bottom:calc(50% + 28px)' : 'top:calc(50% + 28px)'};z-index:1;`,
        cardStyle: `display:block;padding:16px 18px;background:#FFFFFF;border:1px solid ${fut ? 'rgba(107,75,222,.45)' : '#D3D8D1'};color:#0F1A17;text-decoration:none;transition:transform .2s;${fut ? 'opacity:.82;' : ''}`,
        stemStyle: `position:absolute;left:50%;width:0;height:28px;border-left:2px solid #D3D8D1;${up ? 'top:100%' : 'bottom:100%'};`,
        dotStyle: `position:absolute;left:50%;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:${col};box-shadow:0 0 14px ${col};${up ? 'top:calc(100% + 28px - 8px)' : 'bottom:calc(100% + 28px - 8px)'};`,
      };
    });
    const nr = R[R.findIndex((r) => r.id === rid) + 1];

    const e = byId[eid] || X[0];
    const ti = tour.findIndex((t) => t.id === e.id);
    const link = (t) => (t ? { year: t.year, title: t.title, go: openEx(t.id) } : null);
    const prev = link(e.prev && byId[e.prev]);
    const next = link(e.next && byId[e.next]);
    const fut = e.year > 2026;
    const todayIdx = tour.findIndex((t) => t.year > 2026);
    const exv = {
      year: e.year, roman: roman(e.year), title: e.title, text: e.text, future: fut, accent: fut ? C : G,
      badge: badge(e.status), origin: O[e.origin], roomName: roomOf(e.room).name, material: fut ? 'souvenir, matériau inconnu' : 'document d\'archive',
      sources: e.sources.map(([label, url, kind, date]) => ({ label, url, kind, date })),
      hasSources: e.sources.length > 0, noSources: e.sources.length === 0,
      hasWitness: !!e.witness, witnessName: e.witness ? e.witness[0] : '', witnessText: e.witness ? e.witness[1] : '',
      prev, next, hasPrev: !!prev, hasNext: !!next, isEnd: !next,
      endLabel: nr ? `Salle suivante : ${nr.name} →` : 'Terminer la visite →',
      endGo: nr ? openRoom(nr.id) : nav('home'),
      stepLabel: `Étape ${ti + 1} / ${tour.length} de la visite`,
      pct: Math.round(((ti + 1) / tour.length) * 100),
      barStyle: `position:absolute;left:0;top:-1px;height:5px;width:${((ti + 1) / tour.length) * 100}%;background:linear-gradient(90deg,${G},${fut ? C : G});box-shadow:0 8px 24px -8px rgba(15,26,23,.3);`,
      todayStyle: `position:absolute;left:${(todayIdx / tour.length) * 100}%;top:-6px;height:15px;border-left:2px dashed ${G};`,
    };

    const ticks=[];for(let y=2006;y<=2046;y++){const ang=(y-2026)*6.75,fut=y>2026,big=y%5===0;ticks.push({style:`position:absolute;left:50%;top:0;width:${big?3:2}px;height:50%;margin-left:-1px;transform-origin:50% 100%;transform:rotate(${ang}deg);background:linear-gradient(180deg,${fut?'#6B4BDE':'#0F7B63'} 0 ${big?'6.5%':'4%'},transparent 0);opacity:${fut?Math.max(.14,1-(y-2026)*0.045):1};`});}
    const ringDots=X.map((e)=>{const a=(e.year-2026)*6.75*Math.PI/180,fut=e.year>2026,c=fut?'#6B4BDE':'#0F7B63';return{style:`position:absolute;left:${50+37*Math.sin(a)}%;top:${50-37*Math.cos(a)}%;width:16px;height:16px;margin:-8px 0 0 -8px;border-radius:50%;background:${c};border:3px solid #FFFFFF;box-shadow:0 0 0 1px ${c};opacity:${fut?.75:1};`};});
    const particles=Array.from({length:22},(_,i)=>{const th=(-62+i*(170/21)+((i*37)%11-5))*Math.PI/180,r=44+((i*53)%9),c=i%3===0?'#0F7B63':'#6B4BDE',sz=3+(i*7)%5;return{style:`position:absolute;left:${50+r*Math.sin(th)}%;top:${50-r*Math.cos(th)}%;width:${sz}px;height:${sz}px;background:${c};opacity:0;animation:drift${1+i%3} ${5+(i*13)%6}s ease-out ${-(i*0.9)}s infinite;`};});
    const rulerTicks=[];for(let y=2006;y<=2046;y++){const fut=y>2026,big=(y%5===0&&y!==2045)||y===2046||y===2006,c=fut?'#6B4BDE':'#0F7B63',op=fut?Math.max(.25,1-(y-2026)*.035):1;rulerTicks.push({label:big?String(y):'',style:`position:absolute;right:0;top:${5+(y-2006)/40*90}%;width:${big?18:9}px;height:${big?2:1}px;background:${c};opacity:${op};`,labelStyle:`position:absolute;right:22px;top:-8px;font-size:12px;line-height:1;color:${fut?'#5B3FD0':'#0F1A17'};letter-spacing:.02em;`});}
    const sp=this.state.scrollP||0, cy=Math.round(2006+sp*40), cf=cy>2026, cc=cf?'#6B4BDE':'#0F7B63';
    const cursor={year:cy,style:`position:absolute;left:4px;right:-12px;top:calc(${5+sp*90}% - 11px);height:22px;display:flex;align-items:center;gap:4px;padding:0 4px;background:${cc};color:#FFFFFF;box-shadow:0 4px 12px -4px rgba(15,26,23,.5);clip-path:polygon(0 0,82% 0,100% 50%,82% 100%,0 100%);transition:top .12s linear;`,dot:'width:6px;height:6px;border-radius:50%;background:#FFFFFF;flex:none;'};
    const relicData=[['nuage',2006,'Le nuage'],['paris',2015,'Accord de Paris'],['webb',2021,'Télescope Webb'],['interface',2034,'Interface invisible'],['jardin',2038,'Jardin des voisins'],['memoire',2046,'Mémoire partagée']];
    const relics=relicData.map(([id,y,t])=>{const a=(y-2026)*6.75*Math.PI/180,fut=y>2026,c=fut?'#6B4BDE':'#0F7B63';return{slot:'relique-'+id,ph:t,label:y+' · '+t,
      style:`position:absolute;left:${50+56*Math.sin(a)}%;top:${50-56*Math.cos(a)}%;width:62px;margin:-31px 0 0 -31px;display:flex;flex-direction:column;align-items:center;z-index:2;animation:bob ${3+(y%3)}s ease-in-out ${-(y%5)}s infinite alternate;`,
      frame:`position:relative;width:62px;height:62px;border-radius:50%;background:#FFFFFF;box-shadow:0 0 0 2px #FFFFFF,0 0 0 3px ${c},0 8px 16px -6px rgba(15,26,23,.4);${fut?'filter:blur(1.2px) saturate(.6) hue-rotate(30deg);opacity:.8;':''}`,
      labelStyle:`margin-top:6px;padding:1px 6px;background:${fut?'rgba(255,255,255,.8)':'#FFFFFF'};border:1px solid ${fut?'#C9BFF2':'#D3D8D1'};font-size:12px;line-height:1.3;color:${fut?'#5B3FD0':'#0F1A17'};white-space:nowrap;`};});
    const torn=this.state.torn, von=this.state.voyageOn;
    const cardS=(d)=>`display:flex;flex-direction:column;transition:${von?`opacity .7s ease ${d}s,transform .7s cubic-bezier(.2,.8,.2,1) ${d}s`:'opacity .3s ease'};opacity:${von?1:0};transform:translateY(${von?0:28}px);`;
    const dotS=(d,c)=>`flex:none;width:24px;height:24px;border-radius:50%;background:${von?c:'#E1E5DF'};box-shadow:0 0 0 4px #F4F4EF,0 0 0 5px ${c};transition:background .4s ease ${d}s;position:relative;z-index:1;`;
    const v={card1:cardS(0.15),card2:cardS(0.75),card3:cardS(1.35),dot1:dotS(0.15,'#0F7B63'),dot2:dotS(0.75,'#6B4BDE'),dot3:dotS(1.35,'#0F7B63'),
      track:`position:absolute;left:11px;right:0;top:10px;height:3px;background:linear-gradient(90deg,#0F7B63,#6B4BDE 50%,#0F7B63);transform-origin:left;transform:scaleX(${von?1:0});transition:transform 1.8s cubic-bezier(.6,0,.2,1) .1s;`,
      typed:`display:inline-block;overflow:hidden;white-space:nowrap;vertical-align:bottom;width:${von?'17ch':'0'};transition:${von?'width 1.4s steps(17) .5s':'none'};`,
      flash:`position:absolute;inset:0;background:radial-gradient(circle at 50% 40%,rgba(155,132,242,.55),transparent 70%);pointer-events:none;opacity:0;${von?'animation:flashOnce 1.4s ease-in-out 2.1s 1;':''}`};
    const lon=this.state.lireOn;
    const stamps=[['●','Documenté','#1E6B3A','Arrivé et sourcé : vous pouvez le vérifier.',-8],['◐','Projeté','#5B3FD0','Une suite plausible de ce qui existe déjà.',6],['✦','Fiction','#A02C8C','Un rêve assumé, pour ouvrir l\'imagination.',-4],['?','Non vérifié','#A8531A','Rapporté de 2046, sans preuve pour l\'instant.',9]].map(([glyph,label,c,text,rot],i)=>({glyph,label,text,
      style:`width:128px;height:128px;border-radius:50%;border:3px solid ${c};padding:6px;color:${c};background:radial-gradient(circle,rgba(255,255,255,0) 60%,${c}11);transform:${lon?`scale(1) rotate(${rot}deg)`:'scale(1.7) rotate(-24deg)'};opacity:${lon?.92:0};transition:${lon?`transform .45s cubic-bezier(.3,1.7,.5,1) ${0.2+i*0.35}s,opacity .2s linear ${0.2+i*0.35}s`:'opacity .2s'};`,
      inner:`width:100%;height:100%;border-radius:50%;border:1.5px dashed ${c};display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;`}));
    const branchStyle=`position:absolute;left:0;right:0;top:50%;height:8px;margin-top:-4px;border-radius:8px;background:linear-gradient(90deg,#5B4A2E,#0F7B63 30%,#0F7B63 55%,#6B4BDE 85%,rgba(107,75,222,.3));box-shadow:0 4px 10px -4px rgba(15,26,23,.4);transform-origin:left center;transform:scaleX(${this.state.defisOn?1:0});transition:${this.state.defisOn?'transform 1.8s cubic-bezier(.65,0,.25,1) .1s':'transform .3s ease'};`;
    const don=this.state.defisOn;
    const anim={};
    [[.4,true],[.7,false],[1.0,true],[1.3,false],[1.6,true]].forEach(([d,up],k)=>{
      anim['l'+(k+1)]={
        shape:`position:absolute;inset:0;transform-origin:50% ${up?'100%':'0'};transform:scale(${don?1:.12});opacity:${don?1:0};transition:${don?`transform .75s cubic-bezier(.3,1.45,.5,1) ${d}s,opacity .3s ease ${d}s`:'transform .2s,opacity .2s'};`,
        tint:`position:absolute;inset:0;background:linear-gradient(160deg,#E6F2E4,#B7D9BE);clip-path:path('M110 5 C245 83, 259 289, 110 374 C-39 289, -25 83, 110 5 Z');pointer-events:none;opacity:${k===0||!don?(k===0?0:1):0};transition:${don&&k>0?`opacity 1.1s ease ${d+.75}s`:'none'};`,
        text:`position:relative;z-index:1;display:flex;align-items:center;justify-content:center;opacity:${don?1:0};transform:translateY(${don?0:8}px);transition:${don?`opacity .5s ease ${d+.5}s,transform .5s ease ${d+.5}s`:'opacity .2s'};`};
    });
    const ps=this.state.portal, op=ps==='opening';
    const openPortal=(skip)=>{
      const reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if(skip||reduce){this.setState({portal:'fading'});setTimeout(()=>{document.documentElement.style.overflow='';this.setState({portal:'gone'});},450);return;}
      this.setState({portal:'opening'});
      setTimeout(()=>{document.documentElement.style.overflow='';this.setState({portal:'gone'});},3150);
    };
    const leafS=(side)=>`position:absolute;top:0;bottom:0;${side}:0;width:50%;transform-origin:${side} center;transform:rotateY(${op?(side==='left'?-108:108):0}deg);transition:transform 1.7s cubic-bezier(.55,0,.2,1) .95s;transform-style:preserve-3d;`;
    const portal={show:ps!=='gone',
      overlay:`position:fixed;inset:0;z-index:200;display:flex;align-items:center;justify-content:center;overflow:hidden;background:radial-gradient(ellipse 90% 70% at 50% 40%,#FFFFFF,#ECEFEA 60%,#DDE3DC);opacity:${ps==='fading'?0:1};transition:opacity .45s ease;${op?'animation:portalOut .8s ease 2.3s forwards;':''}`,
      facade:`width:min(90vw,1080px);height:min(96vh,900px);display:flex;flex-direction:column;align-items:center;transform-origin:50% 55%;transform:scale(${op?1.35:1});max-height:100vh;transition:transform 2.2s cubic-bezier(.6,0,.3,1) 1.1s;`,
      left:leafS('left'),right:leafS('right'),
      glow:`position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,rgba(127,214,190,.55),rgba(155,132,242,.25) 45%,transparent 75%);opacity:${op?1:.35};transition:opacity 1.2s ease .9s;`,
      seam:`position:absolute;left:50%;top:0;bottom:0;width:2px;margin-left:-1px;background:linear-gradient(180deg,transparent,#7FD6BE 30%,#B7A6FF 70%,transparent);box-shadow:0 0 14px 3px rgba(127,214,190,.6);opacity:${op?0:1};transition:opacity .4s;${op?'':'animation:seamGlow 3s ease-in-out infinite;'}`,
      text:`position:absolute;inset:0;z-index:3;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center;padding:16px;pointer-events:none;background:radial-gradient(ellipse 60% 55% at 50% 48%,rgba(8,14,12,.82),rgba(8,14,12,.35) 70%,transparent 100%);opacity:${op?0:1};transform:scale(${op?.96:1});transition:opacity .45s ease .55s,transform .45s ease .55s;`,
      key:`position:relative;display:block;width:180px;height:66px;transform-origin:31px 50%;${op?'animation:keyTurn .8s cubic-bezier(.5,0,.3,1) forwards;':'animation:keyFloat 3s ease-in-out infinite alternate;'}filter:drop-shadow(0 0 ${op?18:8}px rgba(227,204,142,.55));`,
      skipStyle:`position:absolute;top:14px;right:18px;white-space:nowrap;background:rgba(255,255,255,.8);border:1px solid #D3D8D1;color:#4F5B55;font-size:15px;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:8px 14px;opacity:${op?0:1};transition:opacity .3s;`,
      enter:()=>openPortal(false), skip:()=>openPortal(true)};
    const stubStyle=`width:3.6rem;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:14px 0;background:#0F7B63;color:#FFFFFF;-webkit-mask:radial-gradient(circle at 0 0,transparent 10px,#000 11px) top/100% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 10px,#000 11px) bottom/100% 51% no-repeat;mask:radial-gradient(circle at 0 0,transparent 10px,#000 11px) top/100% 51% no-repeat,radial-gradient(circle at 0 100%,transparent 10px,#000 11px) bottom/100% 51% no-repeat;transform-origin:0 100%;transition:transform .35s cubic-bezier(.3,1.6,.5,1);transform:${torn?'translate(10px,6px) rotate(12deg)':'none'};`;
    return {
      relics, stubStyle, v, tl, stamps, branchStyle, anim, portal, goPrompt: openEx('le-prompt'), tearTicket: () => this.setState({ torn: true }), mendTicket: () => this.setState({ torn: false }),
      rulerTicks, cursor,
      particles, ticks, ringDots, isHome: view === 'home', isSalle: view === 'salle', isOeuvre: view === 'oeuvre',
      goHome: nav('home'), goRooms: nav('home', {}, 'salles'), goThreads: nav('home', {}, 'fils'), goUnderstand: nav('home', {}, 'comprendre'), goDefis: nav('home', {}, 'defis'), goEphemeral: nav('home', {}, 'ephemere'),
      goTour: openEx(tour[0].id), rooms, lanes, lucky,
      room: { ...room, period: per(room) }, plaques,
      startThread: openEx(R.length ? X.find((x) => x.room === rid && !x.prev).id : ''),
      hasNextRoom: !!nr, nextRoomName: nr ? nr.name : '', goNextRoom: nr ? openRoom(nr.id) : () => {},
      ex: exv, backToRoom: openRoom(e.room),
    };
  }
}
