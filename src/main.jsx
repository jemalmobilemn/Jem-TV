import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import Hls from 'hls.js';
import {Tv,Play,Pause,Search,Heart,Clock3,Plus,Link as LinkIcon,FolderOpen,Settings,ChevronDown,ChevronRight,Volume2,VolumeX,Maximize,Subtitles,MonitorPlay,RefreshCw,Trash2,Menu,X,Globe,Film,Music,Radio,Wifi,Info,ArrowLeft,Upload,SkipBack,SkipForward} from 'lucide-react';
import './style.css';

const DEFAULT_URL='https://iptv-org.github.io/iptv/index.m3u';
const STORE='jemtv.v1';
function parseM3U(text){
 const lines=text.replace(/\r/g,'').split('\n'); const out=[]; let meta=null;
 for(const raw of lines){const line=raw.trim(); if(!line)continue;
  if(line.startsWith('#EXTINF')){const comma=line.lastIndexOf(','); const attrs=line.slice(0,comma<0?undefined:comma); const name=comma>=0?line.slice(comma+1).trim():(attrs.match(/tvg-name="([^"]+)"/)?.[1]||'Unknown'); const get=k=>attrs.match(new RegExp(k+'="([^"]*)"','i'))?.[1]||''; meta={name:name||'Unknown channel',logo:get('tvg-logo'),group:get('group-title')||'Other',country:get('tvg-country'),id:get('tvg-id')};}
  else if(!line.startsWith('#')&&meta){out.push({...meta,url:line,key:line});meta=null;}
 }
 return out;
}
function App(){
 const [channels,setChannels]=useState([]),[active,setActive]=useState(null),[query,setQuery]=useState(''),[group,setGroup]=useState('All channels'),[tab,setTab]=useState('channels');
 const [favorites,setFavorites]=useState(()=>JSON.parse(localStorage.getItem(STORE+'.favs')||'[]'));
 const [recent,setRecent]=useState(()=>JSON.parse(localStorage.getItem(STORE+'.recent')||'[]'));
 const [playlistUrl,setPlaylistUrl]=useState(localStorage.getItem(STORE+'.url')||DEFAULT_URL);
 const [customUrl,setCustomUrl]=useState(''),[showAdd,setShowAdd]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const [playing,setPlaying]=useState(false),[muted,setMuted]=useState(false),[volume,setVolume]=useState(0.8),[sideOpen,setSideOpen]=useState(true),[showInfo,setShowInfo]=useState(false);
 const videoRef=useRef(null),hlsRef=useRef(null),fileRef=useRef(null),playlistFileRef=useRef(null);
 useEffect(()=>localStorage.setItem(STORE+'.favs',JSON.stringify(favorites)),[favorites]);
 useEffect(()=>localStorage.setItem(STORE+'.recent',JSON.stringify(recent.slice(0,80))),[recent]);
 useEffect(()=>{loadPlaylist(playlistUrl);},[]);
 async function loadPlaylist(url){
  if(!url)return; setBusy(true);setError('');
  try{const res=await fetch(url);if(!res.ok)throw new Error('Playlist request failed: '+res.status);const txt=await res.text();const list=parseM3U(txt);if(!list.length)throw new Error('No channels found. Check that the URL returns an M3U playlist.');setChannels(list);setPlaylistUrl(url);localStorage.setItem(STORE+'.url',url);setGroup('All channels');}
  catch(e){setError(e.message+' If this is a CORS-restricted source, try another M3U URL or upload the playlist file.');}
  finally{setBusy(false);}
 }
 function addPlaylist(url){setShowAdd(false);loadPlaylist(url);}
 function addLocalPlaylist(file){const r=new FileReader();r.onload=()=>{const list=parseM3U(String(r.result||''));if(!list.length){setError('No valid M3U channels found in this file.');return;}setChannels(list);setPlaylistUrl('');setGroup('All channels');setError('');};r.readAsText(file);}
 function play(ch){
  setActive(ch);setPlaying(false);setError('');
  setRecent(old=>[ch,...old.filter(x=>x.url!==ch.url)].slice(0,80));
  const v=videoRef.current;if(!v)return;
  if(hlsRef.current){hlsRef.current.destroy();hlsRef.current=null;}
  v.pause();v.removeAttribute('src');v.load();
  if(Hls.isSupported()&&/\.m3u8($|\?)/i.test(ch.url)){
   const h=new Hls({enableWorker:true,lowLatencyMode:true});hlsRef.current=h;h.loadSource(ch.url);h.attachMedia(v);
   h.on(Hls.Events.MANIFEST_PARSED,()=>v.play().catch(()=>setError('Press Play to start this stream.')));
   h.on(Hls.Events.ERROR,(_,data)=>{if(data.fatal)setError('Stream playback failed. The channel may be offline, blocked, or unsupported.');});
  }else{v.src=ch.url;v.play().catch(()=>setError('Press Play to start, or this stream may not be supported by your browser.'));}
 }
 useEffect(()=>{const v=videoRef.current;if(v){v.volume=volume;v.muted=muted;}},[volume,muted]);
 useEffect(()=>()=>{if(hlsRef.current)hlsRef.current.destroy();},[]);
 const groups=useMemo(()=>['All channels',...new Set(channels.map(c=>c.group||'Other').sort())],[channels]);
 const shown=useMemo(()=>{let arr=tab==='favorites'?channels.filter(c=>favorites.includes(c.url)):tab==='recent'?recent:channels;if(group!=='All channels'&&tab==='channels')arr=arr.filter(c=>c.group===group);if(query)arr=arr.filter(c=>(c.name+' '+c.group+' '+c.country).toLowerCase().includes(query.toLowerCase()));return arr;},[channels,favorites,recent,group,query,tab]);
 const toggleFav=ch=>setFavorites(old=>old.includes(ch.url)?old.filter(x=>x!==ch.url):[...old,ch.url]);
 function xtream(){const server=prompt('Enter Xtream server URL (example: https://example.com)');if(!server)return;const user=prompt('Username');if(!user)return;const pass=prompt('Password');if(!pass)return;addPlaylist(server.replace(/\/$/,'')+'/get.php?username='+encodeURIComponent(user)+'&password='+encodeURIComponent(pass)+'&type=m3u_plus&output=ts');}
 function localFiles(files){const f=files?.[0];if(!f)return;const url=URL.createObjectURL(f);play({name:f.name,group:'Local files',logo:'',url,key:url});}
 const count=channels.length;
 return <div className="app">
  <header className="topbar"><button className="iconbtn mobile" onClick={()=>setSideOpen(!sideOpen)}><Menu/></button><div className="brand"><span className="brandmark"><Tv size={22}/></span><span>JEM <b>TV</b></span></div><div className="topsearch"><Search size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search channels..."/></div><button className="topbtn" onClick={()=>setShowAdd(true)}><Plus size={17}/> <span>Add playlist</span></button><button className="iconbtn" title="Reload playlist" onClick={()=>loadPlaylist(playlistUrl)}><RefreshCw size={18}/></button></header>
  <div className="layout">
   <aside className={'sidebar '+(sideOpen?'open':'closed')}>
    <div className="side-label">LIBRARY</div>
    <button className={'navitem '+(tab==='channels'?'selected':'')} onClick={()=>{setTab('channels');setGroup('All channels')}}><Radio/>All channels <span>{count.toLocaleString()}</span></button>
    <button className={'navitem '+(tab==='favorites'?'selected':'')} onClick={()=>setTab('favorites')}><Heart/>Favorites <span>{favorites.length}</span></button>
    <button className={'navitem '+(tab==='recent'?'selected':'')} onClick={()=>setTab('recent')}><Clock3/>Recently played</button>
    <div className="side-label category-label">CATEGORIES</div>
    <div className="groups">{groups.map(g=><button key={g} className={'groupitem '+(group===g?'active':'')} onClick={()=>{setTab('channels');setGroup(g)}}><ChevronRight size={14}/>{g}<span>{g==='All channels'?count:channels.filter(c=>c.group===g).length}</span></button>)}</div>
    <div className="side-bottom"><button className="navitem" onClick={()=>fileRef.current?.click()}><FolderOpen/>Open media file</button><button className="navitem" onClick={()=>setShowInfo(!showInfo)}><Info/>About Jem TV</button><div className="version">JEM TV PLAYER · 1.0.0</div></div>
   </aside>
   <main className="main">
    <section className="player-wrap">
     <div className="video-area">
      <video ref={videoRef} playsInline controls={false} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onClick={()=>{}}/>
      {!active&&<div className="empty-player"><div className="biglogo"><Tv size={48}/></div><h2>Welcome to Jem TV</h2><p>Select a channel to start watching</p><button className="primary" onClick={()=>setShowAdd(true)}><Plus size={17}/> Add IPTV playlist</button></div>}
      {active&&<div className="video-overlay-top"><div className="now-playing"><span className="live-dot"></span> LIVE <span>{active.name}</span></div><button className="iconbtn" onClick={()=>setShowInfo(!showInfo)}><Info size={17}/></button></div>}
      {active&&<div className="video-controls"><div className="control-left"><button className="playbtn" onClick={()=>videoRef.current?.paused?videoRef.current?.play():videoRef.current?.pause()}>{playing?<Pause fill="currentColor"/>:<Play fill="currentColor"/>}</button><span className="control-title">{active.name}</span></div><div className="control-right"><button className="iconbtn" onClick={()=>setMuted(!muted)}>{muted?<VolumeX/>:<Volume2/>}</button><input className="volume" type="range" min="0" max="1" step=".05" value={volume} onChange={e=>setVolume(+e.target.value)}/><button className="iconbtn" onClick={()=>{const v=videoRef.current;if(v?.requestFullscreen)v.requestFullscreen();}}><Maximize/></button></div></div>}
     </div>
     {active&&<div className="nowbar"><div className="channel-avatar">{active.logo?<img src={active.logo} onError={e=>e.currentTarget.style.display='none'}/>:<Tv/>}</div><div className="nowtext"><b>{active.name}</b><small>{active.group||'Live TV'} {active.country?'· '+active.country:''}</small></div><button className={'iconbtn '+(favorites.includes(active.url)?'favorited':'')} onClick={()=>toggleFav(active)}><Heart fill={favorites.includes(active.url)?'currentColor':'none'}/></button></div>}
     {error&&<div className="errorbar">{error}<button onClick={()=>setError('')}><X size={15}/></button></div>}
    </section>
    <section className="channel-section">
     <div className="section-head"><div><h2>{tab==='favorites'?'Favorites':tab==='recent'?'Recently played':group}</h2><p>{shown.length.toLocaleString()} channels available in this list</p></div><div className="list-actions"><button className="subtle" onClick={()=>playlistFileRef.current?.click()}><Upload size={16}/> Import M3U</button><button className="subtle" onClick={()=>setShowAdd(true)}><Plus size={16}/> Add URL</button></div></div>
     {busy&&<div className="loading"><RefreshCw className="spin"/> Loading playlist…</div>}
     {!busy&&shown.length===0&&<div className="empty-list"><Radio size={30}/><b>{channels.length?'No channels match your search':'No playlist loaded'}</b><p>{channels.length?'Try another search or category.':'Load the public playlist or add your own M3U link.'}</p><button className="primary" onClick={()=>setShowAdd(true)}>Add playlist</button></div>}
     <div className="channel-grid">{shown.slice(0,600).map((ch,i)=><button key={ch.url+i} className={'channel-card '+(active?.url===ch.url?'current':'')} onClick={()=>play(ch)}><div className="logo-box">{ch.logo?<img src={ch.logo} loading="lazy" onError={e=>{e.currentTarget.style.display='none';}}/>:<Tv size={22}/>}</div><div className="channel-meta"><b title={ch.name}>{ch.name}</b><small>{ch.group||'Other'}</small></div><span className="mini-play"><Play size={14} fill="currentColor"/></span></button>)}</div>
     {shown.length>600&&<p className="limit-note">Showing first 600 results. Use search to find more channels.</p>}
    </section>
   </main>
  </div>
  {showAdd&&<div className="modal-backdrop" onClick={()=>setShowAdd(false)}><div className="modal" onClick={e=>e.stopPropagation()}><div className="modal-head"><div><h2>Add IPTV playlist</h2><p>Connect your own M3U or M3U8 source</p></div><button className="iconbtn" onClick={()=>setShowAdd(false)}><X/></button></div><label>Playlist URL</label><div className="url-field"><LinkIcon size={18}/><input value={customUrl} onChange={e=>setCustomUrl(e.target.value)} placeholder="https://example.com/playlist.m3u"/></div><button className="primary wide" onClick={()=>addPlaylist(customUrl.trim())} disabled={!customUrl.trim()}>Load playlist URL</button><div className="or">OR</div><button className="secondary wide" onClick={()=>{setShowAdd(false);playlistFileRef.current?.click()}}><Upload size={17}/> Choose M3U file</button><button className="secondary wide" onClick={xtream}><Globe size={17}/> Xtream Codes login</button><div className="preset"><b>Public starter playlist</b><p>IPTV-org community playlist. Channel availability varies.</p><button className="textlink" onClick={()=>{setCustomUrl(DEFAULT_URL);addPlaylist(DEFAULT_URL)}}>Load IPTV-org playlist</button></div></div></div>}
  {showInfo&&<div className="toast-info"><b>Jem TV Player</b><p>VLC-inspired IPTV and local media player.</p><small>Use only streams you are authorized to access.</small><button onClick={()=>setShowInfo(false)}>Close</button></div>}
  <input ref={playlistFileRef} type="file" accept=".m3u,.m3u8,.txt,audio/x-mpegurl,application/vnd.apple.mpegurl" hidden onChange={e=>{if(e.target.files?.[0])addLocalPlaylist(e.target.files[0]);e.target.value='';}}/>
  <input ref={fileRef} type="file" accept="video/*,audio/*" hidden onChange={e=>localFiles(e.target.files)}/>
  <footer className="footer"><span>JEM TV</span><span>VLC-inspired media experience</span></footer>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>);
