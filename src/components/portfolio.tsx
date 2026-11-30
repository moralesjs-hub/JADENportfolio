"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll } from "framer-motion";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChevronRight, Copy, Github, Linkedin, Menu, X, Activity, Cpu, Database, Network, Terminal, Zap } from "lucide-react";
import type { GitHubProfile } from "@/lib/github";
import { projects, skills, type Project } from "@/data/portfolio";
const filters = ["All","Applied AI","Full-Stack","Computer Vision","Vehicle Telemetry","Mobile Computing","Cross-Platform","Machine Learning","Educational Data Mining"] as const;
type Filter = typeof filters[number];
const projectById = Object.fromEntries(projects.map(project=>[project.id,project])) as Record<string,Project>;
function SpaceInvadersModal({open,onClose}:{open:boolean;onClose:()=>void}) {
 const canvasRef=useRef<HTMLCanvasElement|null>(null);
 const [hud,setHud]=useState({score:0,wave:1,lives:1});
 const [gameOver,setGameOver]=useState(false);
 const [gameKey,setGameKey]=useState(0);
 const keysRef=useState<{left:boolean;right:boolean;shoot:boolean}>({left:false,right:false,shoot:false})[0];

 useEffect(()=>{
  if(!open)return;
  const onKey=(e:KeyboardEvent)=>{
   if(e.key==="Escape")onClose();
   if((e.key==="r"||e.key==="R")&&gameOver)setGameKey(k=>k+1);
   if(e.key==="ArrowLeft"||e.key==="a"||e.key==="A")keysRef.left=true;
   if(e.key==="ArrowRight"||e.key==="d"||e.key==="D")keysRef.right=true;
   if(e.key===" "){e.preventDefault();keysRef.shoot=true;}
  };
  const onKeyUp=(e:KeyboardEvent)=>{
   if(e.key==="ArrowLeft"||e.key==="a"||e.key==="A")keysRef.left=false;
   if(e.key==="ArrowRight"||e.key==="d"||e.key==="D")keysRef.right=false;
   if(e.key===" ")keysRef.shoot=false;
  };
  window.addEventListener("keydown",onKey);
  window.addEventListener("keyup",onKeyUp);
  return()=>{window.removeEventListener("keydown",onKey);window.removeEventListener("keyup",onKeyUp);};
 },[open,onClose,keysRef,gameOver]);

 useEffect(()=>{
  const canvas=canvasRef.current;
  if(!open||!canvas)return;
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  setHud({score:0,wave:1,lives:1});
  setGameOver(false);

  const W=800,H=600;
  const COLORS=["#DC5AE6","#46D2F0","#FADC46"];
  const POINTS=[30,20,10];
  const stars=Array.from({length:70},()=>({x:Math.random()*W,y:Math.random()*H}));

  const createWave=(waveNum:number)=>{
   const list:{x:number;y:number;w:number;h:number;color:string;points:number}[]=[];
   const startX=140,startY=65+Math.min(waveNum-1,4)*18;
   for(let r=0;r<3;r++){
    for(let c=0;c<6;c++){
     list.push({x:150+c*84,y:startY+r*48,w:36,h:26,color:COLORS[r],points:POINTS[r]});
    }
   }
   return list;
  };

  const createShields=()=>{
   const blocks:{x:number;y:number;w:number;h:number}[]=[];
   const bs=8,sy=H-135;
   for(let i=0;i<4;i++){
    const bx=115+i*175;
    for(let row=0;row<4;row++){
     for(let col=0;col<9;col++){
      if(row===3&&col>=2&&col<=6)continue;
      if(row===0&&(col===0||col===8))continue;
      blocks.push({x:bx+col*bs,y:sy+row*bs,w:bs,h:bs});
     }
    }
   }
   return blocks;
  };

  const hit=(a:{x:number;y:number;w:number;h:number},b:{x:number;y:number;w:number;h:number})=>
   a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;

  let px=W/2-24,py=H-55,pw=48,ph=24,cooldown=0,lives=1,score=0,wave=1;
  let alienDir=1,animTimer=0,animFrame=0,ended=false,raf=0;
  let aliens=createWave(1);
  const shields=createShields();
  const pBullets:{x:number;y:number;w:number;h:number}[]=[];
  const eBullets:{x:number;y:number;w:number;h:number}[]=[];

  const loop=()=>{
   if(!ended){
    if(keysRef.left)px-=10;
    if(keysRef.right)px+=10;
    px=Math.max(16,Math.min(W-pw-16,px));
    if(cooldown>0)cooldown--;
    if(keysRef.shoot&&cooldown===0){cooldown=6;pBullets.push({x:px+pw/2-2,y:py-12,w:4,h:12});}

    const speed=4.2+(18-aliens.length)*0.25+(wave-1)*1.0;
    animTimer++;
    if(animTimer>=Math.max(3,Math.floor(14-speed*1.5))){animTimer=0;animFrame^=1;}

    let hitEdge=false;
    for(const al of aliens){
     al.x+=alienDir*speed;
     if(al.x+al.w>=W-16||al.x<=16)hitEdge=true;
    }
    if(hitEdge){
     alienDir*=-1;
     for(const al of aliens){
      al.y+=30;
      if(al.y+al.h>=py){ended=true;setGameOver(true);}
     }
    }

    if(aliens.length>0&&Math.random()<0.07+wave*0.015){
     const s=aliens[Math.floor(Math.random()*aliens.length)];
     eBullets.push({x:s.x+s.w/2-2,y:s.y+s.h,w:4,h:12});
    }

    for(let i=pBullets.length-1;i>=0;i--){
     const b=pBullets[i];
     b.y-=16;
     if(b.y+b.h<0){pBullets.splice(i,1);continue;}
     const sIdx=shields.findIndex(sh=>hit(b,sh));
     if(sIdx!==-1){shields.splice(sIdx,1);pBullets.splice(i,1);continue;}
     const aIdx=aliens.findIndex(al=>hit(b,al));
     if(aIdx!==-1){
      score+=aliens[aIdx].points;
      aliens.splice(aIdx,1);
      pBullets.splice(i,1);
      setHud({score,wave,lives});
     }
    }

    for(let i=eBullets.length-1;i>=0;i--){
     const b=eBullets[i];
     b.y+=9.5;
     if(b.y>H){eBullets.splice(i,1);continue;}
     const sIdx=shields.findIndex(sh=>hit(b,sh));
     if(sIdx!==-1){shields.splice(sIdx,1);eBullets.splice(i,1);continue;}
     if(hit(b,{x:px,y:py,w:pw,h:ph})){
      eBullets.splice(i,1);
      lives-=1;
      setHud({score,wave,lives});
      if(lives<=0){ended=true;setGameOver(true);}
     }
    }

    if(aliens.length===0){
     wave+=1;
     aliens=createWave(wave);
     pBullets.length=0;
     eBullets.length=0;
     setHud({score,wave,lives});
    }
   }

   ctx.fillStyle="#0A0A12";
   ctx.fillRect(0,0,W,H);
   ctx.fillStyle="#5A5A78";
   for(const s of stars)ctx.fillRect(s.x,s.y,1.5,1.5);

   ctx.fillStyle="#3CE66E";
   for(const sh of shields)ctx.fillRect(sh.x,sh.y,sh.w,sh.h);

   const legOff=animFrame%2===0?0:4;
   for(const al of aliens){
    ctx.fillStyle=al.color;
    ctx.fillRect(al.x+4,al.y+4,al.w-8,al.h-10);
    ctx.fillStyle="#0A0A12";
    ctx.fillRect(al.x+10,al.y+9,5,5);
    ctx.fillRect(al.x+al.w-15,al.y+9,5,5);
    ctx.fillStyle=al.color;
    ctx.fillRect(al.x+4+legOff,al.y+al.h-6,6,6);
    ctx.fillRect(al.x+al.w-10-legOff,al.y+al.h-6,6,6);
   }

   ctx.fillStyle="#F0F0F0";
   for(const b of pBullets)ctx.fillRect(b.x,b.y,b.w,b.h);
   ctx.fillStyle="#EB4650";
   for(const b of eBullets)ctx.fillRect(b.x,b.y,b.w,b.h);

   ctx.fillStyle="#3CE66E";
   ctx.fillRect(px,py+8,pw,16);
   ctx.fillRect(px+pw/2-6,py,12,10);

   raf=requestAnimationFrame(loop);
  };
  raf=requestAnimationFrame(loop);
  return()=>cancelAnimationFrame(raf);
 },[open,gameKey,canvasRef,keysRef]);

 return <AnimatePresence>{open&&<motion.div className="drawer-backdrop" style={{justifyContent:"center",alignItems:"center",padding:16}} initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
  <motion.div role="dialog" aria-modal="true" aria-label="Space Invaders Mini Game" className="card game-modal" initial={{scale:0.94,opacity:0}} animate={{scale:1,opacity:1}} exit={{scale:0.94,opacity:0}}>
   <div className="game-head">
    <span className="mono" style={{color:"var(--cyan)",fontWeight:700}}>SCORE: {hud.score} &nbsp; WAVE: {hud.wave} &nbsp; LIVES: {hud.lives}</span>
    <button className="icon-btn" onClick={onClose} aria-label="Close game"><X size={18}/></button>
   </div>
   <div className="game-stage">
    <canvas ref={canvasRef} width={800} height={600} className="game-canvas"/>
    {gameOver&&<div className="game-overlay">
     <p className="mono" style={{fontSize:22,color:"var(--red)",fontWeight:700,margin:0}}>GAME OVER</p>
     <p className="mono" style={{fontSize:12,color:"var(--text)",margin:0}}>Final Score: {hud.score}</p>
     <button className="btn btn-primary mono" onClick={()=>setGameKey(k=>k+1)}>PLAY AGAIN (R)</button>
    </div>}
   </div>
   <div className="game-controls">
    <button type="button" className="btn mono" onMouseDown={()=>{keysRef.left=true;}} onMouseUp={()=>{keysRef.left=false;}} onMouseLeave={()=>{keysRef.left=false;}} onTouchStart={()=>{keysRef.left=true;}} onTouchEnd={()=>{keysRef.left=false;}}>◀</button>
    <button type="button" className="btn btn-primary mono" onMouseDown={()=>{keysRef.shoot=true;}} onMouseUp={()=>{keysRef.shoot=false;}} onMouseLeave={()=>{keysRef.shoot=false;}} onTouchStart={()=>{keysRef.shoot=true;}} onTouchEnd={()=>{keysRef.shoot=false;}}>FIRE</button>
    <button type="button" className="btn mono" onMouseDown={()=>{keysRef.right=true;}} onMouseUp={()=>{keysRef.right=false;}} onMouseLeave={()=>{keysRef.right=false;}} onTouchStart={()=>{keysRef.right=true;}} onTouchEnd={()=>{keysRef.right=false;}}>▶</button>
   </div>
   <p className="mono muted" style={{fontSize:10,textAlign:"center",margin:0}}>Move: ← → or A / D &middot; Shoot: Space &middot; Restart: R</p>
  </motion.div>
 </motion.div>}</AnimatePresence>;
}

function InteractiveTerminal({github,onSelectProject,onPlay}:{github:GitHubProfile;onSelectProject:(project:Project)=>void;onPlay:()=>void}) {
 const [input,setInput]=useState("");
 const [history,setHistory]=useState<{cmd:string;lines:string[]}[]>([
  {cmd:"whoami",lines:["Jaden Morales — CS & Applied AI @ College of Charleston (2027)","Building full-stack web apps, mobile tools, and smart AI products."]}
 ]);
 const runCommand=(raw:string)=>{
  const cmd=raw.trim().toLowerCase();
  if(!cmd)return;
  if(cmd==="clear"){setHistory([]);setInput("");return;}
  let lines:string[]=[];
  if(cmd==="help") lines=["Commands: about, projects, skills, resume, contact, play, clear"];
  else if(cmd==="play") { lines=["Launching Space Invaders..."]; onPlay(); }
  else if(cmd==="about"||cmd==="whoami") lines=["Jaden Morales — Charleston, SC","B.A. Computer Science, Minor in Applied AI (Expected May 2027)"];
  else if(cmd==="projects") lines=projects.map(p=>`${p.number}  ${p.name} — ${p.category.join(", ")}`);
  else if(cmd==="skills") lines=skills.map(s=>`${s.title}: ${s.items.slice(0,5).join(", ")}`);
  else if(cmd==="resume") { lines=["Opening JadenMoralesResume.pdf..."]; window.open("/JadenMoralesResume.pdf","_blank","noopener,noreferrer"); }
  else if(cmd==="contact") lines=["Email: jadensmorales04@gmail.com","GitHub: github.com/moralesjs-hub","LinkedIn: linkedin.com/in/jadensmorales"];
  else lines=[`Command not found: ${cmd}. Try 'help'.`];
  setHistory(prev=>[...prev.slice(-3),{cmd,lines}]);
  setInput("");
 };
 return <motion.div className="telemetry card terminal-card" initial={{opacity:0,x:25}} animate={{opacity:1,x:0}} transition={{delay:.18,duration:.7}}>
  <div className="terminal-bar">
   <div className="terminal-dots"><span/><span/><span/></div>
   <span className="mono terminal-title">jaden@portfolio:~</span>
   <span className="live-chip"><i/> INTERACTIVE</span>
  </div>
  <div className="terminal-chips" role="group" aria-label="Quick terminal commands">
   {["about","projects","skills","resume","contact","play"].map(c=><button key={c} type="button" className="terminal-chip mono" onClick={()=>runCommand(c)}>{c}</button>)}
  </div>
  <div className="terminal-body mono" aria-live="polite">
   {history.length===0&&<div className="terminal-muted">Type a command or click one above. Try &apos;help&apos;.</div>}
   {history.map((entry,idx)=><motion.div key={`${entry.cmd}-${idx}`} className="terminal-entry" initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:.18}}>
    <div className="terminal-cmd"><span>$</span> {entry.cmd}</div>
    {entry.lines.map((line,i)=>{
     const matched=entry.cmd==="projects"?projects[i]:undefined;
     return matched?<button key={line} type="button" className="terminal-line terminal-link" onClick={()=>onSelectProject(matched)}>{line} <ArrowUpRight size={12}/></button>:<div key={line} className="terminal-line">{line}</div>;
    })}
   </motion.div>)}
  </div>
  <form className="terminal-form" onSubmit={e=>{e.preventDefault();runCommand(input);}}>
   <span className="mono terminal-prompt">$</span>
   <input className="terminal-input mono" value={input} onChange={e=>setInput(e.target.value)} placeholder="type a command (help, projects, skills)..." aria-label="Terminal command input"/>
  </form>
  <div className="github-signal"><span className="github-mini"><Github size={16}/></span><span><b>@{github.login}</b><small>{github.public_repos} public repositories &middot; {github.followers} followers</small></span><a href={github.html_url} target="_blank" rel="noreferrer" aria-label="View GitHub profile"><ArrowUpRight size={16}/></a></div>
 </motion.div>;
}
function Architecture({project}:{project:Project}) { return <div className="arch" aria-label={`${project.name} architecture flow`}>{project.architecture.map((node,index)=><div className="arch-node" key={node}><span className="arch-index mono">0{index+1}</span><span>{node}</span>{index<project.architecture.length-1&&<ChevronRight size={15} className="arch-arrow"/>}</div>)}</div>; }
function Drawer({project,onClose}:{project:Project|null;onClose:()=>void}) {
 useEffect(()=>{
  if(!project)return;
  const old=document.body.style.overflow;
  document.body.style.overflow="hidden";
  const key=(event:KeyboardEvent)=>{if(event.key==="Escape")onClose()};
  window.addEventListener("keydown",key);
  return()=>{document.body.style.overflow=old;window.removeEventListener("keydown",key)};
 },[project,onClose]);
 return <AnimatePresence>{project&&<motion.div className="drawer-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onMouseDown={event=>{if(event.target===event.currentTarget)onClose()}}>
  <motion.aside role="dialog" aria-modal="true" aria-labelledby="drawer-title" className="drawer" initial={{x:"100%"}} animate={{x:0}} exit={{x:"100%"}} transition={{type:"spring",damping:28,stiffness:220}}>
   <button className="icon-btn drawer-close" onClick={onClose} aria-label="Close project details"><X size={19}/></button>
   <p className="eyebrow mono">PROJECT // {project.number}</p>
   <h2 id="drawer-title">{project.name}</h2>
   <p className="muted drawer-lede">{project.tagline}</p>
   <h3 className="mono drawer-label">HOW IT WORKS</h3>
   <Architecture project={project}/>
   <h3 className="mono drawer-label">WHY IT'S BUILT THIS WAY</h3>
   <ul className="decision-list">{project.decisions.map(item=><li key={item}>{item}</li>)}</ul>
   <h3 className="mono drawer-label">HIGHLIGHTS</h3>
   <ul className="decision-list">{project.highlights.map(item=><li key={item}>{item}</li>)}</ul>
   <h3 className="mono drawer-label">TECH STACK</h3>
   <div className="tags">{project.stack.map(tag=><span className="tag" key={tag}>{tag}</span>)}</div>
   {project.repo&&<div className="drawer-repo">
    <span className="eyebrow">GITHUB CODE</span>
    <a href={project.repo} target="_blank" rel="noreferrer" className="repo-link">{project.repo.replace("https://github.com/","")} <ArrowUpRight size={16}/></a>
    <span className="muted">Updates hourly from GitHub.</span>
   </div>}
  </motion.aside>
 </motion.div>}</AnimatePresence>;
}
export function Portfolio({github}:{github:GitHubProfile}) {
 const [filter,setFilter]=useState<Filter>("All"),[selected,setSelected]=useState<Project|null>(null),[activeArchitecture,setActiveArchitecture]=useState(projects[0].id),[mobileOpen,setMobileOpen]=useState(false),[copied,setCopied]=useState(false),[gameOpen,setGameOpen]=useState(false),[ufos,setUfos]=useState([{top:8,reverse:false,delay:0},{top:20,reverse:true,delay:-1.4},{top:33,reverse:false,delay:-2.8},{top:46,reverse:true,delay:-4.1},{top:59,reverse:false,delay:-0.9},{top:71,reverse:true,delay:-3.3},{top:82,reverse:false,delay:-5.0},{top:92,reverse:true,delay:-2.1}]);
 const visible=filter==="All"?projects:projects.filter(project=>project.category.includes(filter)); const {scrollYProgress}=useScroll();
 const handleCopy=async()=>{try{await navigator.clipboard.writeText("jadensmorales04@gmail.com");setCopied(true);window.setTimeout(()=>setCopied(false),2200)}catch{window.location.href="mailto:jadensmorales04@gmail.com"}};
 return <>
 <motion.div className="scroll-progress" style={{scaleX:scrollYProgress}} aria-hidden="true"/>
 {ufos.map((u,idx)=><div key={idx} className={u.reverse?"ufo-flyby reverse":"ufo-flyby"} style={{top:`${u.top}%`,animationDelay:`${u.delay}s`}} onAnimationIteration={()=>setUfos(prev=>prev.map((item,i)=>i===idx?{...item,top:5+Math.floor(Math.random()*88),reverse:Math.random()<0.5}:item))} aria-hidden="true">
  <svg viewBox="0 0 16 7" fill="currentColor"><path d="M5 0h6v1H5V0zM3 1h10v1H3V1zM1 2h14v2H1V2zM0 4h16v1H0V4zM2 5h2v2H2V5zm5 0h2v2H7V5zm5 0h2v2h-2V5z"/></svg>
 </div>)}
 <header className="nav"><div className="shell nav-inner"><a href="#home" className="wordmark mono">jaden<span>.</span>morales<i className="brand-pulse"/></a><nav id="main-navigation" className={mobileOpen?"nav-links open":"nav-links"} aria-label="Main navigation"><a onClick={()=>setMobileOpen(false)} href="#projects"><span className="mono" style={{color:"var(--muted)",marginRight:5}}>01</span>Projects</a><a onClick={()=>setMobileOpen(false)} href="#skills"><span className="mono" style={{color:"var(--muted)",marginRight:5}}>02</span>Skills</a><a onClick={()=>setMobileOpen(false)} href="#experience"><span className="mono" style={{color:"var(--muted)",marginRight:5}}>03</span>Experience</a><a onClick={()=>setMobileOpen(false)} href="#contact"><span className="mono" style={{color:"var(--muted)",marginRight:5}}>04</span>Contact</a><a className="nav-resume" href="/JadenMoralesResume.pdf" target="_blank" rel="noreferrer">Resume <ArrowUpRight size={14}/></a><a href="https://github.com/moralesjs-hub" target="_blank" rel="noreferrer" aria-label="GitHub profile"><Github size={17}/></a><a href="https://www.linkedin.com/in/jadensmorales/" target="_blank" rel="noreferrer" aria-label="LinkedIn profile"><Linkedin size={17}/></a></nav><button className="mobile-menu icon-btn" onClick={()=>setMobileOpen(!mobileOpen)} aria-label={mobileOpen?"Close menu":"Open menu"} aria-expanded={mobileOpen} aria-controls="main-navigation">{mobileOpen?<X/>:<Menu/>}</button></div></header>
 <main id="home"><section className="hero"><div className="hero-dots"/><div className="shell hero-layout"><motion.div className="hero-copy" initial={{opacity:0,y:18}} animate={{opacity:1,y:0}} transition={{duration:.65}}><div className="status"><span className="pulse"/>AVAILABLE &middot; OPEN TO SOFTWARE &amp; AI ROLES</div><p className="eyebrow mono hero-kicker">COMPUTER SCIENCE / APPLIED AI</p><h1>Jaden<br/><span>Morales</span></h1><p className="hero-sub">CS &amp; Applied AI student building full-stack web apps, mobile tools, and smart AI products.</p><div className="edu-pill"><span className="edu-dot"/>College of Charleston <i/> B.A. Computer Science, Minor in Applied AI <i/> Expected May 2027 <i/> Charleston, SC</div><div className="hero-actions"><a className="btn btn-primary glow" href="#projects">See my work <ArrowDown size={16}/></a><a className="btn" href="https://github.com/moralesjs-hub" target="_blank" rel="noreferrer"><Github size={16}/> GitHub</a><a className="hero-link" href="https://www.linkedin.com/in/jadensmorales/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={15}/></a></div><div className="hero-meta"><span><span className="signal"/>ONLINE</span><span className="mono">2026</span></div></motion.div>
 <InteractiveTerminal github={github} onSelectProject={setSelected} onPlay={()=>setGameOpen(true)}/></div><a className="scroll-cue mono" href="#projects">SCROLL TO EXPLORE <ArrowDown size={12}/></a></section>
 <section className="section projects-section" id="projects">
  <div className="shell">
   <div className="section-head">
    <div>
     <p className="eyebrow">SELECTED WORK / 2024 TO 2026</p>
     <h2 className="section-title">Things <span className="cyan">I've built.</span></h2>
     <p className="muted section-lede">Seven projects across AI, web, mobile, and car data.</p>
    </div>
    <span className="mono section-index">01 &middot; 07</span>
   </div>
   <div className="filters" role="group" aria-label="Filter projects">
    {filters.map(item=><button key={item} onClick={()=>setFilter(item)} aria-pressed={filter===item} className={filter===item?"filter active":"filter"}>{filter===item&&<motion.span className="filter-beam" layoutId="filter-beam" transition={{type:"spring",stiffness:450,damping:35}}/>}<span className="filter-label">{item}</span></button>)}
   </div>
   <motion.div layout className="project-grid">
    {visible.map((project,idx)=><motion.button layout key={project.id} className={project.id==="ingredia"?"project-card card feature-card":"project-card card"} onClick={()=>setSelected(project)} initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.12}} transition={{duration:0.35,delay:Math.min(idx*0.05,0.25)}} whileHover={{y:-6,transition:{type:"spring",stiffness:360,damping:24}}} whileTap={{scale:0.985}} onMouseMove={event=>{const rect=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty("--mx",`${event.clientX-rect.left}px`);event.currentTarget.style.setProperty("--my",`${event.clientY-rect.top}px`)}}>
     <span className="spotlight"/>
     <div className="project-card-top">
      <span className="project-num mono">{project.number} / {String(projects.length).padStart(2,"0")}</span>
      <span className="project-open"><ArrowUpRight size={18}/></span>
     </div>
     <div className="project-art" aria-hidden="true">
      <div className={`art-icon art-${project.id}`}>{project.id==="ingredia"?<Cpu/>:project.id==="apex"||project.id==="spool"?<Activity/>:project.id==="veritas"||project.id==="student-success"?<Network/>:project.id==="potare"?<Activity/>:<Database/>}</div>
      <div className="art-grid"/>
      <span className="art-orbit orbit-one"/>
      <span className="art-orbit orbit-two"/>
      <span className="art-label mono">{project.architecture[1]?.toUpperCase()}</span>
     </div>
     <div className="project-content">
      <div className="project-cats">{project.category.map(category=><span key={category}>{category}</span>)}</div>
      <h3>{project.name}</h3>
      {project.subtitle&&<p className="project-subtitle">{project.subtitle}</p>}
      <p>{project.tagline}</p>
      <div className="tags">{project.stack.slice(0,5).map(tag=><span className="tag" key={tag}>{tag}</span>)}</div>
      <div className="card-bottom mono">SEE HOW IT WORKS <ArrowRight size={14}/></div>
     </div>
    </motion.button>)}
   </motion.div>
 <div className="github-strip card"><div className="gh-mark"><Github size={20}/></div><div className="gh-copy"><span className="eyebrow mono">OPEN-SOURCE / GITHUB ACTIVITY</span><h3>@{github.login}<span className="signal"/></h3><p className="muted">{github.public_repos} public repositories <span>-</span> {github.followers} followers <span>-</span> Top languages: {github.languages.join(", ")}</p></div><div className="gh-metrics"><div><strong>{github.repos.reduce((sum,repo)=>sum+repo.stargazers_count,0)}</strong><small>PUBLIC STARS</small></div><div><strong>{github.latestPush?new Date(github.latestPush).toLocaleDateString("en-US",{month:"short",year:"numeric"}):"—"}</strong><small>LAST PUSH</small></div></div><a className="btn" href={github.html_url} target="_blank" rel="noreferrer">Explore GitHub Profile <ArrowUpRight size={15}/></a></div>
 </div></section>
 <section className="section skills-section" id="skills"><div className="shell"><div className="section-head"><div><p className="eyebrow">TOOLS &amp; TECH</p><h2 className="section-title">What <span className="cyan">I use.</span></h2></div><span className="mono section-index">CAPABILITIES</span></div><div className="skills-grid">{skills.map((group,index)=><motion.article className="skill-card card" key={group.title} initial={{opacity:0,y:16}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.15}} transition={{duration:0.35,delay:index*0.06}} whileHover={{y:-5,transition:{type:"spring",stiffness:360,damping:24}}} onMouseMove={event=>{const rect=event.currentTarget.getBoundingClientRect();event.currentTarget.style.setProperty("--mx",`${event.clientX-rect.left}px`);event.currentTarget.style.setProperty("--my",`${event.clientY-rect.top}px`)}}><div className="skill-head"><span className="skill-icon">{index===0?<Terminal/>:index===1?<Cpu/>:index===2?<Database/>:<Zap/>}</span><span className="mono skill-count">0{index+1}</span></div><h3>{group.title}</h3><div className="skill-tags">{group.items.map(item=><span key={item}>{item}</span>)}</div></motion.article>)}</div></div></section>
 <section className="section experience-section" id="experience"><div className="shell"><div className="section-head"><div><p className="eyebrow">EXPERIENCE / COMMUNITY</p><h2 className="section-title">Where I've <span className="cyan">worked &amp; learned.</span></h2></div><span className="mono section-index">2020 &ndash; PRESENT</span></div><div className="experience-layout"><div className="timeline"><article className="timeline-item"><span className="timeline-mark"/><div className="timeline-date mono">2020 &ndash; PRESENT <span>CHARLESTON, SC</span></div><h3>Restaurant Server <span className="muted">/ Hospitality</span></h3><p className="muted">Keep tables, orders, and kitchen timing moving smoothly during busy shifts, and solve guest issues on the spot.</p></article><article className="timeline-item"><span className="timeline-mark"/><div className="timeline-date mono">COLLEGE OF CHARLESTON</div><h3>Campus clubs</h3><p className="muted">Coding/Tech Club &middot; hackathons and coding with peers. Chess Club &middot; regular games focused on strategy and planning ahead.</p></article></div><div className="development"><div className="development-heading"><p className="eyebrow mono">LEARNING / CERTIFICATES</p><h3>Always <span className="cyan">learning.</span></h3><p className="muted">Building hands-on skills in AI and software.</p></div><article className="cert-card card"><div className="cert-meta"><span className="issuer-badge">DeepLearning.AI</span><span className="cert-status">CERTIFICATE</span></div><span className="cert-stamp">AI<br/>CERT</span><h3>Generative AI for Software Development</h3><p className="muted">Using AI tools to plan, build, test, and improve software.</p><div className="cert-footer"><span className="mono">FROM / DEEPLEARNING.AI</span><span className="mono">COMPLETED / 10/14/2026</span></div></article><article className="module-card card"><div><p className="eyebrow mono">SHORT COURSES</p><h3>AI agent courses</h3><p className="muted">Short courses on how AI agents remember, work together, and connect to tools.</p></div><div className="cert-tags"><span>LangGraph Agentic Memory</span><span>Multi-Agent Systems (crewAI)</span><span>MCP Application Architecture</span><span>Adaptive Agents</span></div><span className="mono module-issuer">DEEPLEARNING.AI / SPECIALIZED MODULES</span></article></div></div></div></section>
 <section className="section contact-section" id="contact"><div className="shell"><motion.div className="contact-card card" initial={{opacity:0,y:20}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:0.2}} transition={{duration:0.45}}><div className="contact-glow"/><div className="contact-inner"><p className="eyebrow">LET'S TALK</p><h2>Let's build<br/><span className="cyan">something great.</span></h2><p className="muted">Open to software and AI roles. Got an idea or a role in mind? Reach out.</p><div className="contact-actions"><button className="btn btn-primary" onClick={handleCopy}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?"Email copied":"Copy email address"}</button><a className="btn" href="mailto:jadensmorales04@gmail.com">jadensmorales04@gmail.com <ArrowUpRight size={14}/></a></div><div className="contact-links"><a href="tel:+18434157012">+1 843 415 7012</a><a href="https://github.com/moralesjs-hub" target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={13}/></a><a href="https://www.linkedin.com/in/jadensmorales/" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={13}/></a></div></div><div className="contact-orb" aria-hidden="true"><div><Activity/><span>READY TO CONNECT</span></div></div></motion.div></div></section>
 </main><footer className="footer"><div className="shell footer-inner"><a href="#home" className="wordmark mono">JM <span>//</span> DEV <i className="brand-pulse"/></a><span className="muted">Designed and engineered by Jaden Morales</span><span className="mono footer-status"><i/> AVAILABLE FOR 2027</span><span className="muted">&copy; {new Date().getFullYear()} Jaden Morales</span></div></footer><Drawer project={selected} onClose={()=>setSelected(null)}/><SpaceInvadersModal open={gameOpen} onClose={()=>setGameOpen(false)}/>
 <style jsx global>{`
 .nav{height:74px;position:sticky;top:0;z-index:30;background:#09090bc9;backdrop-filter:blur(18px);border-bottom:1px solid #ffffff0d}.nav-inner{height:100%;display:flex;align-items:center;justify-content:space-between}.wordmark{font-size:14px;font-weight:800;letter-spacing:.05em}.wordmark span{color:var(--cyan);padding:0 4px}.nav-links{display:flex;align-items:center;gap:clamp(13px,2vw,24px);font-size:12px;line-height:1;color:#c4c4ca;white-space:nowrap}.nav-links a{min-height:40px;display:inline-flex;align-items:center;justify-content:center;line-height:1;transition:color .2s}.nav-links a:hover{color:var(--cyan)}.nav-links a:focus-visible,.mobile-menu:focus-visible{outline:2px solid var(--cyan);outline-offset:3px;border-radius:7px}.nav-links .nav-resume{display:inline-flex;align-items:center;justify-content:center;gap:3px;min-height:36px;line-height:1;color:var(--cyan);padding:0 11px;border:1px solid #22d3ee48;border-radius:8px;background:#22d3ee0a}.mobile-menu{display:none;align-items:center;justify-content:center;width:42px;height:42px}
 .hero{position:relative;min-height:calc(100vh - 74px);display:flex;align-items:center;overflow:hidden;border-bottom:1px solid #ffffff0a}.hero-dots{position:absolute;inset:0 0 0 35%;opacity:.37;background-image:radial-gradient(#70707875 1px,transparent 1px);background-size:23px 23px;mask-image:radial-gradient(ellipse at 57% 42%,#000 0%,transparent 69%);pointer-events:none}.hero-layout{position:relative;display:grid;grid-template-columns:1.05fr .95fr;gap:55px;align-items:center;padding-top:45px;padding-bottom:78px}.status{display:inline-flex;align-items:center;gap:9px;background:#10b98112;border:1px solid #10b98133;border-radius:30px;padding:8px 12px;color:#a7f3d0;font:10px ui-monospace,monospace;letter-spacing:.025em}.pulse,.signal{height:7px;width:7px;border-radius:50%;background:var(--green);display:inline-block;box-shadow:0 0 10px #10b981aa;animation:pulse 1.9s infinite}.hero-kicker{margin-top:39px;margin-bottom:12px}.hero h1{font-size:clamp(60px,8vw,100px);line-height:.94;letter-spacing:-.085em;margin:0;font-weight:720}.hero h1 span{color:#9999a2}.hero-sub{font-size:18px;color:#c4c4ca;line-height:1.6;max-width:490px;margin:22px 0 17px}.edu-pill{display:flex;flex-wrap:wrap;align-items:center;gap:7px;font-size:10px;color:#9c9ca4;line-height:1.8}.edu-pill i{height:3px;width:3px;border-radius:100%;background:#52525b}.edu-dot{width:6px;height:6px;border-radius:100%;background:var(--cyan)}.hero-actions{display:flex;align-items:center;gap:11px;margin-top:27px}.hero-link{font-size:12px;color:#b7b7c0;display:inline-flex;gap:3px;align-items:center;margin-left:5px}.hero-meta{display:flex;gap:20px;align-items:center;margin-top:35px;color:#787882;font:9px ui-monospace,monospace;letter-spacing:.08em}.hero-meta>span:first-child{display:flex;align-items:center;gap:7px;color:#b5b5bd}.hero-meta .signal{height:5px;width:5px}.telemetry{padding:24px;position:relative;overflow:hidden;box-shadow:0 22px 90px #0008,0 0 70px #22d3ee0a}.telemetry:before{content:"";position:absolute;width:240px;height:220px;background:#22d3ee0a;filter:blur(65px);right:-80px;top:20px;pointer-events:none}.telemetry-top{display:flex;justify-content:space-between;align-items:center}.telemetry-top .eyebrow{font-size:9px;margin:0 0 6px}.telemetry-top h2{margin:0;font-size:22px;letter-spacing:-.04em}.live-chip{display:flex;gap:7px;align-items:center;font:9px ui-monospace,monospace;color:#a7f3d0;border:1px solid #10b98135;background:#10b9810b;padding:6px 8px;border-radius:6px}.live-chip i,.footer-status i{height:5px;width:5px;background:var(--green);border-radius:100%;box-shadow:0 0 8px #10b981;display:inline-block}.telemetry-display{height:190px;margin:19px 0 13px;position:relative;overflow:hidden;border-radius:12px;background:radial-gradient(ellipse at 48% 50%,#1b3339,#111318 67%);border:1px solid #ffffff0b;display:flex;align-items:center;justify-content:center;gap:15px}.telemetry-icons{display:flex;align-items:center;gap:12px;position:absolute;top:27px}.telemetry-icons span{width:32px;height:32px;border-radius:8px;background:#1c2228;border:1px solid #41434b;display:grid;place-items:center;color:var(--cyan)}.telemetry-icons svg{width:15px}.telemetry-line{position:absolute;top:44px;left:calc(50% - 59px);width:120px;height:1px;background:linear-gradient(90deg,transparent,var(--cyan),transparent)}.telemetry-line i{position:absolute;top:-2px;width:4px;height:4px;border-radius:100%;background:#a5f3fc;animation:travel 2.5s linear infinite}.telemetry-line i:nth-child(2){animation-delay:.8s}.telemetry-line i:nth-child(3){animation-delay:1.6s}.telemetry-pulse{position:absolute;top:76px;width:105px;height:45px;border:1px solid #22d3ee2c;border-radius:50%;box-shadow:0 0 23px #22d3ee15;transform:perspective(60px) rotateX(38deg)}.telemetry-code{position:absolute;bottom:18px;left:21px;white-space:pre-line;color:#9baab1;font-size:9px;line-height:1.8}.telemetry-projects{display:grid;grid-template-columns:1fr 1fr;gap:7px}.telemetry-project{border:1px solid #ffffff0a;border-radius:7px;background:#ffffff04;color:#aaaab2;padding:8px;text-align:left;font-size:10px;display:flex;align-items:center;gap:7px;cursor:pointer}.telemetry-project>span{font:9px ui-monospace,monospace;color:#6e6e78}.telemetry-project svg{margin-left:auto;opacity:0}.telemetry-project:hover,.telemetry-project.active{border-color:#22d3ee44;color:#d3faff;background:#22d3ee09}.telemetry-project.active svg{opacity:1;color:var(--cyan)}.github-signal{margin-top:14px;padding-top:13px;border-top:1px solid #ffffff0c;display:flex;align-items:center;gap:10px}.github-mini{width:31px;height:31px;display:grid;place-items:center;background:#ffffff0a;border-radius:8px;color:#eee}.github-signal>span:nth-child(2){display:flex;flex-direction:column;gap:3px}.github-signal b{font-size:10px;font-weight:500}.github-signal small{font-size:9px;color:#777780}.github-signal>a{margin-left:auto;color:#8b8b93}.scroll-cue{position:absolute;bottom:25px;left:50%;transform:translateX(-50%);color:#6d6d76;font-size:9px;letter-spacing:.12em}.scroll-cue span{color:var(--cyan);padding-left:8px}
 #projects,#skills,#experience,#contact{scroll-margin-top:90px}.projects-section{padding-top:120px}.section-head{display:flex;justify-content:space-between;align-items:flex-end}.section-head .eyebrow{margin:0;font-size:10px}.section-title{line-height:1.13}.cyan{color:var(--cyan)}.section-lede{font-size:13px;max-width:560px;margin-top:0}.section-index{font-size:10px;color:#777780;margin-bottom:20px}.filters{display:flex;gap:7px;margin:29px 0 19px}.filter{border:1px solid #ffffff14;border-radius:7px;background:#121216;color:#9999a2;padding:8px 12px;font-size:10px;cursor:pointer;transition:.2s}.filter.active,.filter:hover{border-color:#22d3ee55;color:#b8f6ff;background:#22d3ee0d}.project-grid{display:grid;grid-template-columns:1fr 1fr;gap:15px}.project-card{min-width:0;position:relative;text-align:left;color:inherit;padding:0;cursor:pointer;overflow:hidden;transition:border .2s;display:flex;flex-direction:column}.project-card:hover{border-color:#3a5054}.spotlight{position:absolute;inset:0;opacity:0;background:radial-gradient(360px circle at var(--mx,50%) var(--my,50%),#22d3ee16,transparent 63%);transition:opacity .25s;pointer-events:none;z-index:1}.project-card:hover .spotlight{opacity:1}.project-card-top{height:45px;padding:14px 16px 0;display:flex;justify-content:space-between;color:#85858f;z-index:2}.project-num{font-size:9px}.project-open{color:#92929a}.project-art{height:180px;margin:0 15px;position:relative;border-radius:10px;overflow:hidden;background:linear-gradient(132deg,#141d23,#111317 65%);border:1px solid #ffffff08;display:grid;place-items:center}.art-grid{position:absolute;inset:0;background-image:linear-gradient(#ffffff08 1px,transparent 1px),linear-gradient(90deg,#ffffff08 1px,transparent 1px);background-size:24px 24px;mask-image:radial-gradient(ellipse,#000,transparent 74%);opacity:.5}.art-icon{width:58px;height:58px;border-radius:17px;display:grid;place-items:center;position:relative;z-index:2;background:#22d3ee14;border:1px solid #22d3ee4d;color:var(--cyan);box-shadow:0 0 34px #22d3ee20}.art-icon svg{width:26px;height:26px;stroke-width:1.4}.art-apex{color:#10b981;background:#10b98112;border-color:#10b98145;box-shadow:0 0 34px #10b98120}.art-veritas{color:#b69cff;background:#a78bfa14;border-color:#a78bfa4d;box-shadow:0 0 34px #a78bfa20}.art-libro{color:#f5bb74;background:#f59e0b12;border-color:#f59e0b45;box-shadow:0 0 34px #f59e0b20}.art-orbit{position:absolute;border:1px solid #22d3ee19;border-radius:50%;width:155px;height:85px;transform:rotate(-24deg)}.orbit-two{width:205px;height:116px;transform:rotate(34deg);border-color:#10b98116}.art-label{position:absolute;bottom:14px;right:15px;color:#787e85;font-size:8px;letter-spacing:.06em}.project-content{padding:19px 20px 17px;z-index:2;display:flex;flex-direction:column;flex:1}.project-cats{display:flex;gap:7px}.project-cats span{font:8px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.04em;color:#80dce8;background:#22d3ee0d;padding:5px 7px;border-radius:4px}.project-content h3{font-size:23px;letter-spacing:-.04em;margin:11px 0 6px}.project-content p{font-size:11px;line-height:1.6;color:#a1a1aa;margin:0 0 15px;max-width:530px;min-height:36px}.tags{display:flex;flex-wrap:wrap;gap:6px}.tag{font:8px ui-monospace,monospace;padding:5px 7px;color:#a3a3ad;background:#ffffff07;border:1px solid #ffffff0c;border-radius:5px}.card-bottom{margin-top:18px;padding-top:12px;border-top:1px solid #ffffff0b;color:#797983;font-size:8px;letter-spacing:.07em;display:flex;align-items:center;gap:7px}.card-bottom svg{color:var(--cyan)}.github-strip{margin-top:17px;padding:18px;display:flex;align-items:center;gap:15px}.gh-mark{height:39px;width:39px;border-radius:10px;display:grid;place-items:center;background:#ffffff0a;color:#ededf1}.gh-copy{flex:1}.gh-copy .eyebrow{font-size:8px}.gh-copy h3{font:15px ui-monospace,monospace;margin:5px 0}.gh-copy h3 .signal{margin-left:9px;width:6px;height:6px}.gh-copy p{margin:0;font-size:10px}.gh-copy p span{color:#4b4b52;padding:0 3px}.gh-metrics{display:flex;gap:23px}.gh-metrics div{display:flex;flex-direction:column;gap:4px}.gh-metrics strong{font:13px ui-monospace,monospace}.gh-metrics small{font:8px ui-monospace,monospace;color:#777780}.github-strip>.btn{font-size:10px;white-space:nowrap;padding:10px}
 .skills-section{padding-top:45px}.skills-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:27px}.skill-card{padding:17px;transition:border .2s}.skill-card:hover{border-color:#22d3ee44}.skill-head{display:flex;align-items:center;justify-content:space-between}.skill-icon{height:33px;width:33px;display:grid;place-items:center;color:var(--cyan);background:#22d3ee11;border-radius:8px}.skill-icon svg{width:16px}.skill-count{font-size:9px;color:#666670}.skill-card h3{font-size:13px;margin:17px 0 12px}.skill-tags{display:flex;flex-wrap:wrap;gap:6px}.skill-tags span{font:8px ui-monospace,monospace;padding:5px 6px;background:#ffffff07;color:#a2a2ab;border-radius:4px}.experience-section{padding-top:57px}.experience-layout{display:grid;grid-template-columns:1.1fr .9fr;gap:40px;margin-top:34px}.timeline{border-left:1px solid #303036;margin-left:5px;padding-left:24px}.timeline-item{position:relative;padding:0 0 30px}.timeline-mark{position:absolute;left:-29px;top:3px;width:9px;height:9px;border-radius:50%;background:var(--cyan);box-shadow:0 0 12px #22d3ee7a}.timeline-date{font-size:8px;letter-spacing:.1em;color:var(--cyan);margin-bottom:11px}.timeline-date span{color:#6c6c76;padding-left:8px}.timeline-item h3{font-size:15px;margin:0 0 8px}.timeline-item h3 .muted{font-size:11px;font-weight:400}.timeline-item p{font-size:11px;line-height:1.7;margin:0;max-width:510px}.cert-card{padding:21px;position:relative;overflow:hidden}.cert-stamp{float:right;width:46px;height:46px;border:1px solid #22d3ee40;color:var(--cyan);border-radius:50%;display:grid;place-content:center;text-align:center;font:8px/1.3 ui-monospace,monospace;transform:rotate(10deg)}.cert-card .eyebrow{font-size:8px}.cert-card h3{font-size:17px;max-width:280px;line-height:1.35;margin:16px 0 7px}.cert-card>p.muted{font-size:10px}.cert-card hr{margin:18px 0}.cert-label{font-size:8px;color:#797983;letter-spacing:.1em}.cert-tags{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}.cert-tags span{font:8px ui-monospace,monospace;color:#b0b0b7;padding:7px;background:#ffffff07;border:1px solid #ffffff0a;border-radius:5px}
 .contact-section{padding-top:32px;padding-bottom:85px}.contact-card{position:relative;min-height:320px;overflow:hidden;padding:45px}.contact-glow{position:absolute;right:7%;top:-170px;width:490px;height:490px;border-radius:50%;background:radial-gradient(circle,#22d3ee13,transparent 69%);pointer-events:none}.contact-inner{position:relative;z-index:2;max-width:620px}.contact-inner .eyebrow{font-size:9px}.contact-inner h2{font-size:clamp(36px,5vw,56px);line-height:1.03;letter-spacing:-.06em;margin:15px 0}.contact-inner>p.muted{font-size:12px;line-height:1.7;max-width:500px}.contact-actions{display:flex;gap:9px;margin-top:22px}.contact-actions .btn{font-size:10px}.contact-links{display:flex;gap:20px;margin-top:26px;font-size:10px;color:#9b9ba4}.contact-links a{display:flex;gap:3px;align-items:center}.contact-links a:hover{color:var(--cyan)}.contact-orb{position:absolute;right:7%;top:50%;transform:translateY(-50%);width:240px;height:240px;border:1px solid #22d3ee21;border-radius:50%;display:grid;place-items:center;box-shadow:inset 0 0 48px #22d3ee08,0 0 45px #22d3ee08}.contact-orb:before,.contact-orb:after{content:"";position:absolute;inset:17px;border:1px solid #ffffff0c;border-radius:50%;transform:rotateX(62deg)}.contact-orb:after{transform:rotateY(62deg)}.contact-orb>div{display:flex;flex-direction:column;align-items:center;gap:10px;color:var(--cyan);font:8px ui-monospace,monospace;letter-spacing:.08em}.contact-orb svg{width:28px;height:28px;stroke-width:1.3}.footer{border-top:1px solid #ffffff0c;padding:21px 0}.footer-inner{display:flex;align-items:center;justify-content:space-between;font-size:9px}.footer-status{font-size:8px;color:#a4a4ad;display:flex;align-items:center;gap:7px}.drawer-backdrop{position:fixed;inset:0;background:#000b;z-index:60;display:flex;justify-content:flex-end;backdrop-filter:blur(4px)}.drawer{height:100%;width:min(560px,100%);overflow-y:auto;background:#101013;border-left:1px solid #ffffff18;padding:36px 34px 46px;position:relative;box-shadow:-25px 0 80px #0007}.icon-btn{background:transparent;color:#aaa;border:0;cursor:pointer}.drawer-close{position:absolute;right:24px;top:24px}.drawer>.eyebrow{margin-top:18px;font-size:9px}.drawer h2{font-size:42px;letter-spacing:-.06em;margin:11px 0}.drawer-lede{font-size:13px;line-height:1.65;max-width:440px}.drawer-label{font-size:9px;letter-spacing:.1em;color:#8a8a94;margin:30px 0 13px}.arch{display:flex;flex-direction:column;gap:7px}.arch-node{min-height:48px;border:1px solid #ffffff10;background:#ffffff04;border-radius:8px;display:flex;align-items:center;gap:10px;padding:9px 12px;font-size:11px;color:#d4d4d8;position:relative}.arch-index{font-size:8px;color:var(--cyan)}.arch-arrow{position:absolute;right:11px;bottom:-12px;z-index:2;transform:rotate(90deg);color:#6d7b80}.decision-list{padding-left:17px;color:#b6b6be;font-size:11px;line-height:1.8}.decision-list li{padding:4px 0}.drawer-repo{margin-top:27px;border:1px solid #22d3ee28;background:#22d3ee08;border-radius:10px;padding:15px;display:flex;flex-direction:column;gap:10px}.drawer-repo .eyebrow{font-size:8px}.repo-link{display:flex;align-items:center;gap:5px;color:#a5f3fc;font:11px ui-monospace,monospace}.drawer-repo>span:last-child{font-size:9px}.drawer .tag{font-size:9px}
 @keyframes pulse{0%,100%{opacity:1;box-shadow:0 0 0 0 #10b98155}50%{opacity:.75;box-shadow:0 0 0 5px #10b98100}}@keyframes travel{0%{left:0;opacity:0}15%{opacity:1}85%{opacity:1}100%{left:100%;opacity:0}}
 @media(max-width:950px){.hero-layout{grid-template-columns:1fr 1fr;gap:28px}.edu-pill{max-width:400px}.skills-grid{grid-template-columns:1fr 1fr}.github-strip{flex-wrap:wrap}.gh-copy{min-width:220px}.gh-metrics{margin-left:54px}.github-strip>.btn{margin-left:auto}.contact-orb{right:3%;width:190px;height:190px}.contact-inner{max-width:560px}}
 @media(max-width:700px){.shell{width:min(100% - 34px,550px)}.section{padding:78px 0}.nav{height:63px}.nav-links{display:none;position:absolute;top:62px;left:0;right:0;background:#0e0e11;border-bottom:1px solid #ffffff12;padding:17px 24px 22px;flex-direction:column;align-items:stretch;gap:17px}.nav-links.open{display:flex}.nav-links a{padding:4px;justify-content:flex-start}.nav-links .nav-resume{justify-content:center}.mobile-menu{display:block}.hero{min-height:0}.hero-layout{grid-template-columns:1fr;gap:36px;padding-top:63px;padding-bottom:75px}.hero h1{font-size:74px}.hero-kicker{margin-top:26px}.hero-sub{font-size:16px}.status{font-size:8px}.hero-meta{margin-top:26px;font-size:8px}.telemetry{padding:18px}.telemetry-display{height:170px}.scroll-cue{display:none}.section-head{align-items:flex-start}.section-title{font-size:34px}.section-index{display:none}.section-lede{font-size:11px}.projects-section{padding-top:80px}.filters{overflow-x:auto;padding-bottom:3px}.filter{white-space:nowrap}.project-grid{grid-template-columns:1fr}.project-art{height:165px}.project-content{padding:17px}.project-content p{min-height:0}.github-strip{gap:11px;padding:14px}.gh-copy{min-width:0;width:calc(100% - 55px)}.gh-copy p{line-height:1.6}.gh-metrics{margin-left:50px;gap:16px}.github-strip>.btn{margin:0 0 0 auto}.skills-section{padding-top:10px}.skills-grid{gap:9px}.skill-card{padding:13px}.skill-card h3{font-size:11px;min-height:27px}.skill-tags span{font-size:7px}.experience-section{padding-top:45px}.experience-layout{grid-template-columns:1fr;gap:16px}.cert-card{grid-row:1}.contact-section{padding-top:12px;padding-bottom:60px}.contact-card{padding:28px 22px;min-height:0}.contact-inner h2{font-size:44px}.contact-orb{width:120px;height:120px;right:-27px;top:5px;transform:none;opacity:.5}.contact-orb:before,.contact-orb:after{inset:8px}.contact-orb>div span{display:none}.contact-inner{max-width:100%}.contact-inner>p.muted{max-width:360px}.contact-actions{flex-wrap:wrap}.contact-links{gap:14px;flex-wrap:wrap}.footer-inner{flex-wrap:wrap;gap:13px}.footer-inner>span:nth-child(2){display:none}.drawer{padding:25px 22px}.drawer h2{font-size:36px}}
 @media(max-width:390px){.hero h1{font-size:64px}.hero-actions{gap:7px}.hero-actions .btn{padding:10px;font-size:10px}.hero-link{font-size:10px}.status{font-size:7px}.skills-grid{grid-template-columns:1fr}.skill-card h3{min-height:0}.gh-metrics{margin-left:0}.github-strip>.btn{font-size:9px}.contact-orb{opacity:.25}}
 .architecture-showcase{padding:25px}.architecture-showcase .telemetry-top h2{font-size:23px}.architecture-intro{font-size:11px;line-height:1.5;color:#9696a0;margin:12px 0 14px}.architecture-picker{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.architecture-project{min-width:0;min-height:38px;display:flex;align-items:center;gap:7px;padding:7px 8px;border:1px solid #ffffff10;border-radius:7px;background:#ffffff04;color:#a6a6af;font-size:10px;text-align:left;cursor:pointer;transition:border-color .18s,background .18s,color .18s}.architecture-project:hover,.architecture-project.active{border-color:#22d3ee55;background:#22d3ee0d;color:#d9fbff}.architecture-project-number{font-size:8px;color:#6f7b82}.architecture-project svg{margin-left:auto;flex:none;opacity:0;color:var(--cyan)}.architecture-project.active svg{opacity:1}.architecture-canvas{margin-top:13px;padding:15px;border:1px solid #ffffff10;border-radius:11px;background:radial-gradient(ellipse at 50% 0%,#22d3ee0d,transparent 70%),#0c0d11}.architecture-path{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;align-items:stretch}.architecture-step{position:relative;min-width:0;display:flex;flex-direction:column;gap:8px}.architecture-step-index{font-size:8px;color:#6c8990}.architecture-step-node{min-height:52px;display:flex;align-items:center;padding:9px;border:1px solid #22d3ee2c;border-radius:8px;background:linear-gradient(145deg,#172126,#111318);color:#d7e9ec;font-size:10px;line-height:1.4;box-shadow:inset 0 1px #ffffff08}.architecture-connector{position:absolute;left:calc(100% - 1px);top:44px;width:12px;height:1px;background:#22d3ee44;z-index:2}.architecture-connector i{position:absolute;right:1px;top:-2px;width:4px;height:4px;border-radius:50%;background:#a5f3fc;box-shadow:0 0 7px #22d3ee;animation:packet-flow 2.4s linear infinite}.architecture-stack{display:flex;align-items:flex-start;gap:10px;margin-top:13px;padding-top:11px;border-top:1px solid #ffffff0c}.architecture-stack>span{flex:none;padding-top:4px;font-size:7px;letter-spacing:.08em;color:#727d85}.architecture-stack>div{display:flex;flex-wrap:wrap;gap:5px}.architecture-stack>div span{padding:4px 6px;border:1px solid #ffffff10;border-radius:5px;background:#ffffff05;color:#9eaab0;font:8px ui-monospace,monospace}.architecture-project:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
 .hero-layout{grid-template-columns:.92fr 1.08fr;gap:40px}.hero-layout>*{min-width:0}.hero-sub{font-size:17px;line-height:1.65;max-width:520px}.telemetry{padding:28px}.vehicle-display{height:auto;min-height:292px;display:block;padding:18px 20px}.vehicle-readout{display:grid;grid-template-columns:1fr 1fr;gap:17px 20px}.metric-gauge{min-width:0;display:flex;flex-direction:column;gap:6px}.gauge-label,.gauge-note,.vehicle-status small{font:8px ui-monospace,monospace;letter-spacing:.09em;color:#8e9da3}.metric-gauge strong{font:24px ui-monospace,monospace;letter-spacing:-.05em;color:#e8fbfd}.metric-gauge strong small{font-size:10px;color:#9baab1}.gauge-track{height:4px;background:#ffffff12;border-radius:8px;overflow:hidden}.gauge-track i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#22d3ee,#67e8f9);box-shadow:0 0 9px #22d3ee70}.gauge-track.boost i{background:linear-gradient(90deg,#818cf8,#c4b5fd)}.gauge-track.temp i{background:linear-gradient(90deg,#10b981,#a3e635)}.gauge-note{font:9px system-ui,sans-serif;letter-spacing:0;color:#9299a2}.vehicle-status{display:flex;align-items:center;gap:24px;margin-top:18px;padding-top:14px;border-top:1px solid #ffffff12}.vehicle-status>span{display:flex;align-items:baseline;gap:5px;color:#a7a7b0;font-size:10px}.vehicle-status b{font:20px ui-monospace,monospace;color:#f4f4f5}.vehicle-status small{display:block;font-size:7px}.vehicle-status .drive-mode{margin-left:auto;color:#a7f3d0;font:10px ui-monospace,monospace}.drive-mode i{width:6px;height:6px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;display:inline-block}.telemetry-disclaimer{margin:12px 0 0;color:#777f88;font-size:9px}.telemetry-projects{display:block}.telemetry-project{min-height:40px;width:100%;font-size:11px}.telemetry-project.active svg{opacity:1}.telemetry-caption{display:block;margin-top:8px;color:#85858f;font-size:10px}.project-content p:not(.project-subtitle){font-size:13px;line-height:1.65;color:#b5b5bf;min-height:0;margin-bottom:17px}.project-content .project-subtitle{font:8px ui-monospace,monospace;letter-spacing:.05em;color:#84dce7;margin:0 0 9px}.development{display:grid;gap:15px}.development-heading{padding:2px 0 4px}.development-heading .eyebrow{font-size:9px;margin:0}.development-heading h3{font-size:22px;letter-spacing:-.04em;margin:8px 0}.development-heading>p.muted{font-size:11px;line-height:1.6;margin:0}.cert-card,.module-card{padding:25px;position:relative;overflow:hidden;border-color:#22d3ee2a;box-shadow:0 16px 40px #0004,0 0 28px #22d3ee09;transition:transform .2s,border-color .2s,box-shadow .2s}.cert-card:hover,.module-card:hover{transform:translateY(-2px);border-color:#22d3ee55;box-shadow:0 18px 44px #0005,0 0 34px #22d3ee10}.cert-card:before,.module-card:before{content:"";position:absolute;inset:0;background:linear-gradient(135deg,#22d3ee0a,transparent 55%);pointer-events:none}.cert-meta{position:relative;z-index:1;display:flex;align-items:center;gap:9px;flex-wrap:wrap}.issuer-badge{padding:7px 10px;border:1px solid #22d3ee45;background:#22d3ee12;color:#baf7ff;border-radius:7px;font-size:11px;font-weight:700}.cert-status{font:8px ui-monospace,monospace;letter-spacing:.08em;color:#a7f3d0}.cert-card h3,.module-card h3{position:relative;font-size:21px;line-height:1.3;max-width:370px;margin:19px 0 8px}.cert-card>p.muted,.module-card p.muted{position:relative;font-size:12px;line-height:1.65;margin:0;max-width:430px}.cert-footer{position:relative;display:grid;gap:7px;margin-top:22px;padding-top:15px;border-top:1px solid #ffffff12;color:#89929a;font-size:8px;letter-spacing:.04em}.cert-stamp{position:absolute;right:24px;top:63px;width:50px;height:50px}.module-card{display:grid;gap:18px}.module-card h3{margin:8px 0}.module-card .eyebrow{font-size:9px;margin:0}.cert-tags span{font:10px system-ui,sans-serif;padding:8px 10px;color:#c7c7d0;background:#ffffff08;border-color:#ffffff15}.module-issuer{font-size:8px;letter-spacing:.07em;color:#8c949d}.experience-layout{grid-template-columns:.9fr 1.1fr;gap:34px}.timeline-item p{font-size:12px}.status{max-width:100%;flex-wrap:wrap}.filter,.icon-btn,.telemetry-project,.nav-links a{min-height:40px} .project-card:focus-visible,.filter:focus-visible,.telemetry-project:focus-visible,.btn:focus-visible,.nav a:focus-visible,.icon-btn:focus-visible{outline:2px solid var(--cyan);outline-offset:3px}
 @media(max-width:950px){.hero-layout{grid-template-columns:1fr 1fr;gap:24px}.telemetry{padding:20px}.vehicle-display{padding:15px}.metric-gauge strong{font-size:20px}.experience-layout{grid-template-columns:1fr 1fr;gap:20px}}
 @media(max-width:700px){.hero-layout{grid-template-columns:1fr;gap:32px}.hero-actions{flex-wrap:wrap}.hero-link{margin-left:0}.hero-sub{font-size:16px;overflow-wrap:anywhere}.telemetry{padding:18px}.vehicle-display{min-height:0;padding:16px}.vehicle-readout{gap:16px 12px}.metric-gauge strong{font-size:21px}.vehicle-status{gap:14px;flex-wrap:wrap}.vehicle-status .drive-mode{margin-left:auto}.experience-layout{grid-template-columns:1fr;gap:18px}.development{gap:12px}.cert-card,.module-card{padding:20px}.cert-card h3,.module-card h3{font-size:19px}.cert-footer{font-size:7px}.cert-stamp{right:18px;top:65px;width:42px;height:42px}.project-content p:not(.project-subtitle){font-size:14px}.status{line-height:1.5}}
 @media(max-width:390px){.vehicle-readout{grid-template-columns:1fr 1fr}.vehicle-status{gap:9px}.vehicle-status b{font-size:17px}.vehicle-status .drive-mode{width:100%;margin-left:0}.cert-footer{overflow-wrap:anywhere}}
 @media(max-width:950px){.architecture-picker{grid-template-columns:repeat(4,minmax(0,1fr))}.architecture-project{font-size:9px;padding:6px}.architecture-path{gap:8px}.architecture-step-node{font-size:9px;padding:7px}}
 @media(max-width:700px){.architecture-showcase{padding:19px}.architecture-picker{grid-template-columns:repeat(2,minmax(0,1fr))}.architecture-project{font-size:11px;padding:8px}.architecture-path{grid-template-columns:1fr;gap:0}.architecture-step{display:grid;grid-template-columns:30px 1fr;gap:5px 9px;padding-bottom:10px}.architecture-step-index{grid-row:1/3;align-self:center}.architecture-step-node{min-height:40px;font-size:11px}.architecture-connector{left:14px;top:auto;bottom:0;width:1px;height:10px}.architecture-connector i{top:auto;right:-2px;bottom:0;animation:none}}
 @media(prefers-reduced-motion:reduce){*,*::before,*::after{scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
 `}</style></>;
}
