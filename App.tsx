import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, Plus, Phone, Video, MoreVertical, Smile, Paperclip, Mic, Send, ArrowLeft, Trash2, X, Check, CheckCheck, Image as ImageIcon, FileText, Camera, Square, Bird, Users, Lock, LogOut, PhoneOff, MicOff, Volume2, VideoOff, UserPlus, Copy, PhoneIncoming, Megaphone, Globe, Eye, Heart, Flame, ThumbsUp, Laugh, Sparkles } from "lucide-react";

type Msg = { id: string; senderNumber: string; text: string; time: string; createdAt: number; read: boolean; photo?: string };
type Account = { id: string; recordId?: string; name: string; number: string; emoji: string; color: string; online: boolean; lastSeen: string };
type ChatRec = { id: string; recordId?: string; participants: string[]; messages: Msg[] };
type CallRec = { id: string; recordId?: string; fromNumber: string; toNumber: string; type: "audio" | "video"; status: "ringing" | "accepted" | "declined" | "ended"; createdAt: number };
type Reaction = { emoji: string; numbers: string[] };
type ChannelMsg = { id: string; senderNumber: string; text: string; time: string; createdAt: number; photo?: string; reactions: Reaction[] };
type ChannelRec = { id: string; recordId?: string; name: string; description: string; emoji: string; color: string; visibility: "openbaar" | "privé"; adminNumber: string; followers: string[]; messages: ChannelMsg[] };
type GalleryPhoto = { id: string; title: string; emoji: string; category: string; bg: string; sub: string };

const EMOJIS = ["😀","😂","❤️","👍","🙏","😍","🔥","🎉","😊","😉","😅","🥰","😎","🤔","😢","😡","👏","🙌","💪","⚽","🍕","☕","🌞","🎂","✨","💯","🤣","😇","😋","🥳","😴","🤗","👋","👀","💔","🌹","🍀","🚀","🎶","📷","🐶","🐱","🍔","🍻","⚡","🎁","🌈","🍩","🏖️"];
const AVATAR_EMOJIS = ["🐦","🦜","🦅","🦉","🐧","🦋","🐥","🐳","🦊","🐼","🐨","🦁","🐯","🐶","🐱","🦄","🌟","⚡","🎧","🎮"];
const AVATAR_COLORS = ["#1565C0","#1E88E5","#0288D1","#283593","#6A1B9A","#00838F","#2E7D32","#EF6C00","#D81B60","#5D4037"];
const CHANNEL_EMOJIS = ["🐦","⚽","🎮","🎶","🍕","📷","🌍","🏖️","🚀","🎬","📚","💡","🏋️","🎨","🐶","🌿"];
const REACTION_EMOJIS = ["❤️","👍","🔥","😂","😮","🎉"];
const GALLERY: GalleryPhoto[] = [
  {id:"p01",title:"Zonsopgang in de bergen",emoji:"🌄",category:"Natuur",bg:"linear-gradient(135deg,#FF9A56,#FFD166)",sub:"Gouden ochtendlicht"},
  {id:"p02",title:"Rustig bospaadje",emoji:"🌲",category:"Natuur",bg:"linear-gradient(135deg,#2E7D32,#81C784)",sub:"Fris groen"},
  {id:"p03",title:"Waterval in het woud",emoji:"🌊",category:"Natuur",bg:"linear-gradient(135deg,#1565C0,#4FC3F7)",sub:"Koel en helder"},
  {id:"p04",title:"Sterrenhemel",emoji:"🌌",category:"Natuur",bg:"linear-gradient(135deg,#283593,#7E57C2)",sub:"Heldere nacht"},
  {id:"p05",title:"Speelse hond",emoji:"🐶",category:"Dieren",bg:"linear-gradient(135deg,#FF8A65,#FFCC80)",sub:"Altijd vrolijk"},
  {id:"p06",title:"Nieuwsgierige kat",emoji:"🐱",category:"Dieren",bg:"linear-gradient(135deg,#9575CD,#CE93D8)",sub:"Kijk eens hier"},
  {id:"p07",title:"Vrolijke papegaai",emoji:"🦜",category:"Dieren",bg:"linear-gradient(135deg,#26A69A,#AED581)",sub:"Kleurrijk maatje"},
  {id:"p08",title:"Walvis in de zee",emoji:"🐳",category:"Dieren",bg:"linear-gradient(135deg,#0288D1,#80DEEA)",sub:"Grote vriend"},
  {id:"p09",title:"Verse pizza",emoji:"🍕",category:"Eten",bg:"linear-gradient(135deg,#EF6C00,#FFCA28)",sub:"Net uit de oven"},
  {id:"p10",title:"Koffie met hartje",emoji:"☕",category:"Eten",bg:"linear-gradient(135deg,#6D4C41,#BCAAA4)",sub:"Even pauze"},
  {id:"p11",title:"Zomerse taart",emoji:"🍰",category:"Eten",bg:"linear-gradient(135deg,#EC407A,#F48FB1)",sub:"Feest op tafel"},
  {id:"p12",title:"Verse markt",emoji:"🥕",category:"Eten",bg:"linear-gradient(135deg,#43A047,#C5E1A5)",sub:"Vers van het land"},
  {id:"p13",title:"Voetbalavond",emoji:"⚽",category:"Sport",bg:"linear-gradient(135deg,#1E88E5,#66BB6A)",sub:"Spanning tot het einde"},
  {id:"p14",title:"Hardlopen in het park",emoji:"🏃",category:"Sport",bg:"linear-gradient(135deg,#FF7043,#FFAB91)",sub:"Frisse start"},
  {id:"p15",title:"Fietsen langs het water",emoji:"🚲",category:"Sport",bg:"linear-gradient(135deg,#00ACC1,#80DEEA)",sub:"Wind in je haren"},
  {id:"p16",title:"Tennis in de zon",emoji:"🎾",category:"Sport",bg:"linear-gradient(135deg,#7CB342,#DCE775)",sub:"Game, set, match"},
  {id:"p17",title:"Stad bij avond",emoji:"🌆",category:"Stad",bg:"linear-gradient(135deg,#37474F,#78909C)",sub:"Lichtjes aan"},
  {id:"p18",title:"Gezellige straat",emoji:"🏘️",category:"Stad",bg:"linear-gradient(135deg,#5C6BC0,#9FA8DA)",sub:"Wandelen en kijken"},
  {id:"p19",title:"Treinreis",emoji:"🚆",category:"Stad",bg:"linear-gradient(135deg,#00838F,#4DB6AC)",sub:"Onderweg"},
  {id:"p20",title:"Kunst in de stad",emoji:"🎨",category:"Stad",bg:"linear-gradient(135deg,#8E24AA,#BA68C8)",sub:"Kleur op de muur"},
  {id:"p21",title:"Stranddag",emoji:"🏖️",category:"Strand",bg:"linear-gradient(135deg,#0288D1,#FFD54F)",sub:"Zand en zon"},
  {id:"p22",title:"Zonsondergang aan zee",emoji:"🌅",category:"Strand",bg:"linear-gradient(135deg,#FF6E40,#FFAB40)",sub:"Even nagenieten"},
  {id:"p23",title:"Surfen op de golven",emoji:"🏄",category:"Strand",bg:"linear-gradient(135deg,#00BCD4,#B2EBF2)",sub:"Op de golf"},
  {id:"p24",title:"Picknick in het gras",emoji:"🧺",category:"Natuur",bg:"linear-gradient(135deg,#66BB6A,#FFF176)",sub:"Lekker buiten"},
];
const EXAMPLE_CHANNELS = [
  {name:"ChatBird Nieuws", emoji:"🐦", description:"Nieuws en updates over ChatBird, gedeeld door de beheerder.", color:"#1565C0"},
  {name:"Voetbal", emoji:"⚽", description:"Uitslagen, mooie goals en praat mee over voetbal.", color:"#2E7D32"},
  {name:"Gaming", emoji:"🎮", description:"Nieuwe games, tips en game-avonden.", color:"#6A1B9A"},
];
const GALLERY_CATS = ["Alles","Natuur","Dieren","Eten","Sport","Stad","Strand"];

function uid(){ return Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-5); }
function nowTime(){ return new Date().toLocaleTimeString("nl-NL",{hour:"2-digit",minute:"2-digit"}); }
function lastSeenNow(){ return "Laatst gezien vandaag om " + nowTime(); }
function normalizeNumber(raw:string){
  const t = raw.trim().toUpperCase().replace(/\s+/g,"");
  if(!t) return "";
  if(t.startsWith("CB-")) return t;
  if(/^\d{6}$/.test(t)) return "CB-"+t;
  return t;
}
function randomNumber(existing:Set<string>){
  for(let i=0;i<20;i++){
    const n = "CB-" + String(Math.floor(100000 + Math.random()*900000));
    if(!existing.has(n)) return n;
  }
  return "CB-" + String(Math.floor(100000 + Math.random()*900000));
}
async function callApi(action:string, args:any){
  const res = await fetch("actions",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,args})});
  const json = await res.json().catch(()=>({}));
  if(!res.ok || (json as any).error) throw new Error((json as any).error || `Er ging iets mis (${res.status})`);
  return (json as any).data;
}
function photoById(id?: string){ return GALLERY.find(g=>g.id===id); }

function PhotoCard({photo, large=false, onClick}:{photo: GalleryPhoto; large?: boolean; onClick?: ()=>void}){
  return (
    <button type="button" onClick={onClick} className={`w-full text-left rounded-xl overflow-hidden border border-white/40 shadow-sm ${large?"":"cursor-pointer"}`} aria-label={`Foto bekijken: ${photo.title}`}>
      <div className="relative w-full aspect-[4/3] flex flex-col items-center justify-center p-3" style={{background:photo.bg}}>
        <span className={`${large?"text-[88px]":"text-[56px]"} leading-none drop-shadow`} aria-hidden>{photo.emoji}</span>
        <span className="mt-2 bg-black/25 text-white text-[12px] font-semibold px-2.5 py-1 rounded-full max-w-full text-center [overflow-wrap:anywhere]">{photo.category}</span>
      </div>
      <div className="bg-white px-3 py-2.5 flex items-center justify-between gap-2">
        <span className="min-w-0"><span className="block font-semibold text-[14px] leading-tight [overflow-wrap:anywhere]">{photo.title}</span><span className="block text-[12px] text-[#5F7A96] [overflow-wrap:anywhere]">{photo.sub} • ChatBird-galerij</span></span>
        <ImageIcon className="w-4 h-4 text-[#1E88E5] shrink-0"/>
      </div>
    </button>
  );
}

function Inner(){
  const [accounts,setAccounts]=useState<Account[]>([]);
  const [chats,setChats]=useState<ChatRec[]>([]);
  const [calls,setCalls]=useState<CallRec[]>([]);
  const [channels,setChannels]=useState<ChannelRec[]>([]);
  const [loading,setLoading]=useState(true);
  const [apiDown,setApiDown]=useState(false);

  const [me,setMe]=useState<Account|null>(null);
  const [authMode,setAuthMode]=useState<"login"|"create">("create");
  const [loginNumber,setLoginNumber]=useState("");
  const [loginError,setLoginError]=useState<string|null>(null);
  const [createName,setCreateName]=useState("");
  const [createEmoji,setCreateEmoji]=useState("🐦");
  const [createColor,setCreateColor]=useState("#1565C0");
  const [createdAccount,setCreatedAccount]=useState<Account|null>(null);
  const [authBusy,setAuthBusy]=useState(false);

  const [mainTab,setMainTab]=useState<"chats"|"kanalen"|"oproepen">("chats");
  const [selectedChatId,setSelectedChatId]=useState<string|null>(null);
  const [selectedChannelId,setSelectedChannelId]=useState<string|null>(null);
  const [search,setSearch]=useState("");
  const [channelSearch,setChannelSearch]=useState("");
  const [input,setInput]=useState("");
  const [channelInput,setChannelInput]=useState("");
  const [showEmoji,setShowEmoji]=useState(false);
  const [showAttach,setShowAttach]=useState(false);
  const [showAdd,setShowAdd]=useState(false);
  const [addNumber,setAddNumber]=useState("");
  const [addError,setAddError]=useState<string|null>(null);
  const [addBusy,setAddBusy]=useState(false);
  const [toast,setToast]=useState<string|null>(null);
  const [isRecording,setIsRecording]=useState(false);
  const [recSecs,setRecSecs]=useState(0);
  const [deleteConfirm,setDeleteConfirm]=useState<{chatId:string;msgId:string;text:string}|null>(null);
  const [deleteChatConfirm,setDeleteChatConfirm]=useState<ChatRec|null>(null);
  const [showProfile,setShowProfile]=useState(false);
  const [showMembers,setShowMembers]=useState(false);

  // photo picker
  const [showPhotoPicker,setShowPhotoPicker]=useState(false);
  const [photoTarget,setPhotoTarget]=useState<"chat"|"channel">("chat");
  const [selectedPhotoId,setSelectedPhotoId]=useState<string|null>(null);
  const [photoCaption,setPhotoCaption]=useState("");
  const [photoCat,setPhotoCat]=useState("Alles");
  const [viewingPhoto,setViewingPhoto]=useState<{photoId:string; caption:string}|null>(null);

  // channel create
  const [showNewChannel,setShowNewChannel]=useState(false);
  const [chName,setChName]=useState("");
  const [chDesc,setChDesc]=useState("");
  const [chEmoji,setChEmoji]=useState("🐦");
  const [chColor,setChColor]=useState("#1565C0");
  const [chVisibility,setChVisibility]=useState<"openbaar"|"privé">("openbaar");
  const [chBusy,setChBusy]=useState(false);
  const [chError,setChError]=useState<string|null>(null);
  const [channelBusy,setChannelBusy]=useState(false);

  const [muted,setMuted]=useState(false);
  const [speaker,setSpeaker]=useState(false);
  const [cameraOn,setCameraOn]=useState(true);
  const [callSecs,setCallSecs]=useState(0);

  const bottomRef=useRef<HTMLDivElement>(null);
  const channelBottomRef=useRef<HTMLDivElement>(null);
  const meRef=useRef<Account|null>(null);
  meRef.current = me;

  const selectedChat = chats.find(c=>c.id===selectedChatId) || null;
  const selectedChannel = channels.find(c=>c.id===selectedChannelId) || null;
  const otherNumber = selectedChat && me ? selectedChat.participants.find(p=>p!==me.number) || "" : "";
  const otherAccount = accounts.find(a=>a.number===otherNumber);
  const isChannelAdmin = !!(selectedChannel && me && selectedChannel.adminNumber===me.number);
  const isChannelFollower = !!(selectedChannel && me && selectedChannel.followers.includes(me.number));

  const myChats = useMemo(()=>{
    if(!me) return [];
    return chats.filter(c=>c.participants.includes(me.number)).sort((a,b)=>{
      const at = a.messages[a.messages.length-1]?.createdAt || 0;
      const bt = b.messages[b.messages.length-1]?.createdAt || 0;
      return bt-at;
    });
  },[chats,me]);

  const filteredChats = useMemo(()=>{
    const q=search.trim().toLowerCase();
    if(!q) return myChats;
    return myChats.filter(c=>{
      const other = accounts.find(a=>a.number===c.participants.find(p=>p!==me?.number));
      const last = c.messages[c.messages.length-1]?.text || "";
      return (other?.name||"").toLowerCase().includes(q) || (other?.number||"").toLowerCase().includes(q) || last.toLowerCase().includes(q);
    });
  },[myChats,search,accounts,me]);

  const filteredChannels = useMemo(()=>{
    const q=channelSearch.trim().toLowerCase();
    if(!q) return channels;
    return channels.filter(c=>c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
  },[channels,channelSearch]);

  const sortedCalls = useMemo(()=>[...calls].sort((a,b)=>b.createdAt-a.createdAt),[calls]);

  const incomingCall = useMemo(()=>{
    if(!me) return null;
    return calls.find(c=>c.toNumber===me.number && c.status==="ringing") || null;
  },[calls,me]);
  const activeCall = useMemo(()=>{
    if(!me) return null;
    return calls.find(c=>(c.fromNumber===me.number || c.toNumber===me.number) && (c.status==="ringing" || c.status==="accepted")) || null;
  },[calls,me]);
  const callOtherNumber = activeCall && me ? (activeCall.fromNumber===me.number ? activeCall.toNumber : activeCall.fromNumber) : "";
  const callOther = accounts.find(a=>a.number===callOtherNumber);

  async function reloadAll(){
    const [aData,cData,callData,chData] = await Promise.all([
      callApi("records.list",{collection:"chatbird_accounts_v2"}),
      callApi("records.list",{collection:"chatbird_chats_v2"}),
      callApi("records.list",{collection:"chatbird_calls_v2"}),
      callApi("records.list",{collection:"chatbird_channels_v2"}),
    ]);
    const accs:Account[] = ((aData?.records??[]) as any[]).map(r=>({id:r.id,recordId:r.id,name:r.value?.name||"ChatBird gebruiker",number:r.value?.number||"",emoji:r.value?.emoji||"🐦",color:r.value?.color||"#1565C0",online:!!r.value?.online,lastSeen:r.value?.lastSeen||""}));
    const chs:ChatRec[] = ((cData?.records??[]) as any[]).map(r=>({id:r.id,recordId:r.id,participants:Array.isArray(r.value?.participants)?r.value.participants:[],messages:Array.isArray(r.value?.messages)?r.value.messages:[]}));
    const cls:CallRec[] = ((callData?.records??[]) as any[]).map(r=>({id:r.id,recordId:r.id,fromNumber:r.value?.fromNumber||"",toNumber:r.value?.toNumber||"",type:r.value?.type==="video"?"video":"audio",status:r.value?.status||"ended",createdAt:r.value?.createdAt||0}));
    const chns:ChannelRec[] = ((chData?.records??[]) as any[]).map(r=>({id:r.id,recordId:r.id,name:r.value?.name||"Kanaal",description:r.value?.description||"",emoji:r.value?.emoji||"🐦",color:r.value?.color||"#1565C0",visibility:r.value?.visibility==="privé"?"privé":"openbaar",adminNumber:r.value?.adminNumber||"",followers:Array.isArray(r.value?.followers)?r.value.followers:[],messages:Array.isArray(r.value?.messages)?r.value.messages.map((m:any)=>({...m,reactions:Array.isArray(m.reactions)?m.reactions:[]})):[]}));
    setAccounts(accs); setChats(chs); setCalls(cls); setChannels(chns);
    const cur = meRef.current;
    if(cur){
      const fresh = accs.find(a=>a.number===cur.number);
      if(fresh && (fresh.name!==cur.name || fresh.emoji!==cur.emoji || fresh.color!==cur.color)) setMe(fresh);
    }
    return {accs,chs,cls,chns};
  }

  useEffect(()=>{
    let alive=true;
    (async()=>{
      try{ await reloadAll(); }catch{ if(alive) setApiDown(true); }
      if(alive) setLoading(false);
    })();
    return ()=>{ alive=false; };
  },[]);

  useEffect(()=>{
    if(!me) return;
    const t=setInterval(()=>{ reloadAll().catch(()=>{}); },3000);
    return ()=>clearInterval(t);
  },[me?.number]);

  useEffect(()=>{ bottomRef.current?.scrollIntoView({behavior:"smooth",block:"end"}); },[selectedChat?.messages.length, selectedChatId]);
  useEffect(()=>{ channelBottomRef.current?.scrollIntoView({behavior:"smooth",block:"end"}); },[selectedChannel?.messages.length, selectedChannelId]);
  useEffect(()=>{ if(!toast) return; const t=setTimeout(()=>setToast(null),3200); return ()=>clearTimeout(t); },[toast]);
  useEffect(()=>{ if(!isRecording) return; const t=setInterval(()=>setRecSecs(s=>s+1),1000); return ()=>clearInterval(t); },[isRecording]);
  useEffect(()=>{
    if(activeCall?.status==="accepted"){
      const t=setInterval(()=>setCallSecs(s=>s+1),1000);
      return ()=>clearInterval(t);
    } else { setCallSecs(0); }
  },[activeCall?.id, activeCall?.status]);

  useEffect(()=>{
    if(!me || !selectedChat) return;
    const unread = selectedChat.messages.some(m=>m.senderNumber!==me.number && !m.read);
    if(!unread) return;
    const next:ChatRec = {...selectedChat, messages: selectedChat.messages.map(m=> m.senderNumber!==me.number ? {...m, read:true} : m)};
    setChats(prev=>prev.map(c=>c.id===next.id?next:c));
    callApi("records.replace",{collection:"chatbird_chats_v2",id:selectedChat.recordId||selectedChat.id,value:{participants:selectedChat.participants,messages:next.messages}}).catch(()=>{});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[selectedChat?.id, selectedChat?.messages.length, me?.number]);

  async function setAccountOnline(acc:Account, online:boolean){
    try{ await callApi("records.replace",{collection:"chatbird_accounts_v2",id:acc.recordId||acc.id,value:{name:acc.name,number:acc.number,emoji:acc.emoji,color:acc.color,online,lastSeen: online ? "online" : lastSeenNow()}}); }catch{ setApiDown(true); }
  }
  async function handleCreateAccount(){
    const name = createName.trim();
    if(!name || authBusy) return;
    setAuthBusy(true); setLoginError(null);
    try{
      const fresh = await reloadAll();
      const number = randomNumber(new Set(fresh.accs.map(a=>a.number)));
      const value = {name,number,emoji:createEmoji,color:createColor,online:false,lastSeen:lastSeenNow()};
      const created = await callApi("records.create",{collection:"chatbird_accounts_v2",value,idempotency_key:`chatbird-account-${number}`});
      const acc:Account = {id:created?.id||uid(),recordId:created?.id, ...value};
      setCreatedAccount(acc);
      await reloadAll();
      setToast("Account aangemaakt");
    }catch(e){ setLoginError(e instanceof Error?e.message:String(e)); setApiDown(true); }
    finally{ setAuthBusy(false); }
  }
  async function enterWithAccount(acc:Account){
    const updated = {...acc, online:true, lastSeen:"online"};
    setMe(updated); setSelectedChatId(null); setSelectedChannelId(null);
    await setAccountOnline(acc,true);
    try{ await reloadAll(); }catch{}
  }
  async function handleLogin(){
    const num = normalizeNumber(loginNumber);
    if(!num || authBusy) return;
    setAuthBusy(true); setLoginError(null);
    try{
      const fresh = await reloadAll();
      const found = fresh.accs.find(a=>a.number===num);
      if(!found){ setLoginError("Nummer niet gevonden. Controleer het nummer of maak een nieuw account."); return; }
      await enterWithAccount(found);
    }catch(e){ setLoginError(e instanceof Error?e.message:String(e)); setApiDown(true); }
    finally{ setAuthBusy(false); }
  }
  async function handleLogout(){
    if(me){ try{ await setAccountOnline(me,false); }catch{} try{ await reloadAll(); }catch{} }
    setMe(null); setSelectedChatId(null); setSelectedChannelId(null); setCreatedAccount(null); setLoginNumber(""); setCreateName(""); setAuthMode("login");
  }
  async function handleAddContact(){
    const num = normalizeNumber(addNumber);
    if(!num || addBusy) return;
    setAddBusy(true); setAddError(null);
    try{
      if(me && num===me.number){ setAddError("Dit is je eigen nummer. Deel je nummer met een vriend om te chatten."); return; }
      const fresh = await reloadAll();
      const found = fresh.accs.find(a=>a.number===num);
      if(!found){ setAddError("Nummer niet gevonden"); return; }
      const sorted = [me!.number, num].sort();
      const existing = fresh.chs.find(c=>c.participants.length===2 && [...c.participants].sort().join("|")===sorted.join("|"));
      if(existing){ setSelectedChatId(existing.id); setSelectedChannelId(null); setMainTab("chats"); setShowAdd(false); setAddNumber(""); setToast(`Chat met ${found.name} geopend`); return; }
      const created = await callApi("records.create",{collection:"chatbird_chats_v2",value:{participants:sorted,messages:[]},idempotency_key:`chatbird-chat-${sorted.join("-")}`});
      const chat:ChatRec = {id:created?.id||uid(),recordId:created?.id,participants:sorted,messages:[]};
      setChats(prev=>[chat,...prev]);
      setSelectedChatId(chat.id); setSelectedChannelId(null); setMainTab("chats"); setShowAdd(false); setAddNumber(""); setToast(`${found.name} toegevoegd aan je chats`);
    }catch(e){ setAddError(e instanceof Error?e.message:String(e)); }
    finally{ setAddBusy(false); }
  }

  function sendMessage(text:string, photoId?: string){
    if(!me || !selectedChat) return;
    const caption = text.trim();
    if(!caption && !photoId) return;
    const msg:Msg = {id:uid(),senderNumber:me.number,text:caption, time:nowTime(),createdAt:Date.now(),read:false, photo: photoId || undefined};
    const next:ChatRec = {...selectedChat,messages:[...selectedChat.messages,msg]};
    setChats(prev=>prev.map(c=>c.id===next.id?next:c));
    setInput(""); setShowEmoji(false); setShowAttach(false);
    callApi("records.replace",{collection:"chatbird_chats_v2",id:selectedChat.recordId||selectedChat.id,value:{participants:selectedChat.participants,messages:next.messages}}).catch(()=>{ setApiDown(true); setToast("Bericht kon niet worden opgeslagen"); });
  }
  function sendAttachment(label:string){ sendMessage(label); setToast("Bijlage verzonden als tekst (placeholder)"); }
  function stopRecording(){
    setIsRecording(false);
    const secs=recSecs; setRecSecs(0);
    sendMessage(`🎤 Spraakbericht (${Math.floor(secs/60)}:${String(secs%60).padStart(2,"0")})`);
  }
  async function confirmDeleteMessage(){
    if(!deleteConfirm) return;
    const chat = chats.find(c=>c.id===deleteConfirm.chatId); if(!chat){ setDeleteConfirm(null); return; }
    const next = {...chat,messages:chat.messages.filter(m=>m.id!==deleteConfirm.msgId)};
    setChats(prev=>prev.map(c=>c.id===next.id?next:c));
    setDeleteConfirm(null); setToast("Bericht verwijderd");
    try{ await callApi("records.replace",{collection:"chatbird_chats_v2",id:chat.recordId||chat.id,value:{participants:chat.participants,messages:next.messages}}); }catch{ setApiDown(true); }
  }
  async function confirmDeleteChat(){
    if(!deleteChatConfirm) return;
    const id = deleteChatConfirm.id;
    setChats(prev=>prev.filter(c=>c.id!==id));
    if(selectedChatId===id) setSelectedChatId(null);
    setDeleteChatConfirm(null); setToast("Chat verwijderd");
    try{ await callApi("records.delete",{collection:"chatbird_chats_v2",id:deleteChatConfirm.recordId||id}); }catch{ setApiDown(true); }
  }

  // ---------- CHANNELS ----------
  async function saveChannel(ch: ChannelRec){
    await callApi("records.replace",{collection:"chatbird_channels_v2",id:ch.recordId||ch.id,value:{name:ch.name,description:ch.description,emoji:ch.emoji,color:ch.color,visibility:ch.visibility,adminNumber:ch.adminNumber,followers:ch.followers,messages:ch.messages}});
  }
  async function handleCreateChannel(preset?: {name:string;emoji:string;description:string;color:string}){
    const name = (preset?.name || chName).trim();
    const desc = preset?.description || chDesc.trim();
    const emoji = preset?.emoji || chEmoji;
    const color = preset?.color || chColor;
    if(!name || !me || chBusy) return;
    setChBusy(true); setChError(null);
    try{
      if(channels.some(c=>c.name.toLowerCase()===name.toLowerCase())){ setChError("Er is al een kanaal met deze naam."); return; }
      const value = {name,description:desc,emoji,color,visibility:chVisibility,adminNumber:me.number,followers:[me.number],messages:[]};
      const created = await callApi("records.create",{collection:"chatbird_channels_v2",value,idempotency_key:`chatbird-channel-${me.number}-${name.toLowerCase().replace(/[^a-z0-9]+/g,"-")}-${Date.now()}`});
      const ch:ChannelRec = {id:created?.id||uid(),recordId:created?.id,...value};
      setChannels(prev=>[ch,...prev]);
      setSelectedChannelId(ch.id); setSelectedChatId(null); setMainTab("kanalen");
      setShowNewChannel(false); setChName(""); setChDesc(""); setToast(`Kanaal “${name}” aangemaakt — jij bent beheerder`);
      await reloadAll();
    }catch(e){ setChError(e instanceof Error?e.message:String(e)); setApiDown(true); }
    finally{ setChBusy(false); }
  }
  async function toggleFollow(ch: ChannelRec){
    if(!me || channelBusy) return;
    setChannelBusy(true);
    try{
      const following = ch.followers.includes(me.number);
      const next:ChannelRec = {...ch, followers: following ? ch.followers.filter(n=>n!==me.number) : [...ch.followers, me.number]};
      setChannels(prev=>prev.map(x=>x.id===ch.id?next:x));
      await saveChannel(next);
      setToast(following ? `Ontvolgd: ${ch.name}` : `Je volgt nu ${ch.name}`);
    }catch(e){ setToast("Volgen lukte niet — probeer het opnieuw"); setApiDown(true); }
    finally{ setChannelBusy(false); }
  }
  function postChannelMessage(text:string, photoId?: string){
    if(!me || !selectedChannel || !isChannelAdmin) return;
    const caption = text.trim();
    if(!caption && !photoId) return;
    const msg:ChannelMsg = {id:uid(),senderNumber:me.number,text:caption,time:nowTime(),createdAt:Date.now(),photo:photoId||undefined,reactions:[]};
    const next:ChannelRec = {...selectedChannel,messages:[...selectedChannel.messages,msg]};
    setChannels(prev=>prev.map(c=>c.id===next.id?next:c));
    setChannelInput(""); setShowEmoji(false);
    saveChannel(next).catch(()=>{ setApiDown(true); setToast("Kanaalbericht kon niet worden opgeslagen"); });
  }
  async function toggleChannelReaction(msgId:string, emoji:string){
    if(!me || !selectedChannel || channelBusy) return;
    setChannelBusy(true);
    try{
      const nextMessages = selectedChannel.messages.map(m=>{
        if(m.id!==msgId) return m;
        const existing = (m.reactions||[]).find(r=>r.emoji===emoji);
        let reactions:Reaction[];
        if(existing){
          const has = existing.numbers.includes(me.number);
          const updated = {...existing, numbers: has ? existing.numbers.filter(n=>n!==me.number) : [...existing.numbers, me.number]};
          reactions = (m.reactions||[]).map(r=>r.emoji===emoji?updated:r).filter(r=>r.numbers.length>0);
        } else {
          reactions = [...(m.reactions||[]), {emoji, numbers:[me.number]}];
        }
        return {...m, reactions};
      });
      const next:ChannelRec = {...selectedChannel,messages:nextMessages};
      setChannels(prev=>prev.map(c=>c.id===next.id?next:c));
      await saveChannel(next);
    }catch{ setApiDown(true); }
    finally{ setChannelBusy(false); }
  }
  function openPhotoPicker(target:"chat"|"channel"){
    setPhotoTarget(target); setSelectedPhotoId(null); setPhotoCaption(""); setPhotoCat("Alles"); setShowPhotoPicker(true); setShowAttach(false);
  }
  function confirmPhotoSend(){
    if(!selectedPhotoId) return;
    const photo = photoById(selectedPhotoId);
    const caption = photoCaption.trim() || (photo ? photo.title : "");
    if(photoTarget==="channel"){ postChannelMessage(caption, selectedPhotoId); }
    else { sendMessage(caption, selectedPhotoId); }
    setShowPhotoPicker(false); setSelectedPhotoId(null); setPhotoCaption(""); setToast("Foto verstuurd");
  }

  // ---------- CALLS ----------
  async function startCall(type:"audio"|"video"){
    if(!me || !otherAccount || !selectedChat) return;
    if(!otherAccount.online){ setToast("Persoon is offline"); return; }
    try{
      await callApi("records.create",{collection:"chatbird_calls_v2",value:{fromNumber:me.number,toNumber:otherAccount.number,type,status:"ringing",createdAt:Date.now()},idempotency_key:`chatbird-call-${me.number}-${otherAccount.number}-${Date.now()}`});
      setMuted(false); setSpeaker(false); setCameraOn(true); setCallSecs(0);
      await reloadAll();
    }catch(e){ setToast(e instanceof Error?e.message:String(e)); }
  }
  async function acceptCall(){
    if(!incomingCall) return;
    try{ await callApi("records.replace",{collection:"chatbird_calls_v2",id:incomingCall.recordId||incomingCall.id,value:{fromNumber:incomingCall.fromNumber,toNumber:incomingCall.toNumber,type:incomingCall.type,status:"accepted",createdAt:incomingCall.createdAt}}); setMuted(false); setCameraOn(true); await reloadAll(); }catch{}
  }
  async function declineCall(call:CallRec){
    try{ await callApi("records.replace",{collection:"chatbird_calls_v2",id:call.recordId||call.id,value:{fromNumber:call.fromNumber,toNumber:call.toNumber,type:call.type,status:"declined",createdAt:call.createdAt}}); await reloadAll(); setToast("Oproep geweigerd"); }catch{}
  }
  async function hangupCall(){
    if(!activeCall) return;
    const call = activeCall;
    try{ await callApi("records.replace",{collection:"chatbird_calls_v2",id:call.recordId||call.id,value:{fromNumber:call.fromNumber,toNumber:call.toNumber,type:call.type,status:"ended",createdAt:call.createdAt}}); await reloadAll(); }catch{}
    setMuted(false); setSpeaker(false); setCameraOn(true);
  }
  function formatCallTime(s:number){ return `${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`; }
  function callStatusLabel(c:CallRec){
    if(c.status==="ringing") return "Gemist / bezig";
    if(c.status==="accepted") return "Beantwoord";
    if(c.status==="declined") return "Geweigerd";
    return "Beëindigd";
  }
  const hasSelection = !!(selectedChatId || selectedChannelId);

  if(!me){
    return (
      <div className="h-full w-full bg-[#E3F2FD] overflow-x-clip flex items-center justify-center p-4">
        <div className="w-full max-w-[520px] bg-white rounded-[24px] shadow-[0_20px_60px_rgba(21,101,192,.22)] overflow-hidden pop-in">
          <div className="bg-[#1565C0] px-6 py-6 text-white text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-white/15 grid place-items-center text-[36px]">🐦</div>
            <h1 className="text-[28px] font-bold mt-3 leading-none">ChatBird</h1>
            <p className="text-white/85 text-sm mt-1.5">Echt chatten met echte mensen. Geen bots.</p>
          </div>
          {createdAccount ? (
            <div className="p-6 text-center">
              <div className="w-16 h-16 mx-auto rounded-full grid place-items-center text-[32px] text-white" style={{background:createdAccount.color}}>{createdAccount.emoji}</div>
              <h2 className="text-xl font-bold mt-4">Welkom, {createdAccount.name}!</h2>
              <p className="text-sm text-[#5F7A96] mt-1">Dit is jouw nummer, deel hem met vrienden!</p>
              <div className="mt-4 bg-[#E3F2FD] border-2 border-dashed border-[#1E88E5] rounded-2xl px-4 py-4">
                <div className="text-[11px] tracking-[0.2em] text-[#1565C0] font-bold">JOUW CHATBIRD-NUMMER</div>
                <div className="text-[34px] font-black tracking-wide text-[#1565C0] [overflow-wrap:anywhere]">{createdAccount.number}</div>
                <p className="text-xs text-[#5F7A96]">Vrienden voegen je toe door dit nummer in te typen.</p>
              </div>
              <button onClick={()=>enterWithAccount(createdAccount)} className="mt-5 w-full bg-[#1E88E5] hover:bg-[#1565C0] text-white py-3 rounded-full font-semibold">Ga naar mijn chats →</button>
              <p className="text-xs text-[#5F7A96] mt-3">Bewaar je nummer goed — daarmee log je later weer in.</p>
            </div>
          ) : (
            <div className="p-5 sm:p-6">
              <div className="flex bg-[#E3F2FD] rounded-full p-1">
                <button onClick={()=>{setAuthMode("create"); setLoginError(null);}} className={`flex-1 py-2 rounded-full text-sm font-semibold ${authMode==="create"?"bg-[#1565C0] text-white":"text-[#1565C0]"}`}>Maak je ChatBird account</button>
                <button onClick={()=>{setAuthMode("login"); setLoginError(null);}} className={`flex-1 py-2 rounded-full text-sm font-semibold ${authMode==="login"?"bg-[#1565C0] text-white":"text-[#1565C0]"}`}>Inloggen met nummer</button>
              </div>
              {authMode==="create" ? (
                <div className="mt-5 space-y-4">
                  <div><label className="text-sm font-semibold block mb-1.5" htmlFor="createName">Je naam</label><input id="createName" value={createName} onChange={e=>setCreateName(e.target.value)} placeholder="Bijv. Emma" className="w-full border border-[#BBDEFB] rounded-xl px-3.5 py-3 outline-none focus:border-[#1E88E5]"/></div>
                  <div><p className="text-sm font-semibold mb-1.5">Kies je avatar</p><div className="flex flex-wrap gap-1.5">{AVATAR_EMOJIS.map(e=>(<button key={e} onClick={()=>setCreateEmoji(e)} aria-label={`Avatar ${e}`} className={`w-10 h-10 text-[20px] rounded-full grid place-items-center border-2 ${createEmoji===e?"border-[#1565C0] bg-[#E3F2FD]":"border-transparent hover:bg-[#E3F2FD]"}`}>{e}</button>))}</div></div>
                  <div><p className="text-sm font-semibold mb-1.5">Kies avatar kleur</p><div className="flex flex-wrap gap-2">{AVATAR_COLORS.map(c=>(<button key={c} onClick={()=>setCreateColor(c)} aria-label={`Kleur ${c}`} className={`w-8 h-8 rounded-full border-2 ${createColor===c?"border-black scale-110":"border-white shadow"}`} style={{background:c}}/>))}</div></div>
                  <div className="flex items-center gap-3 bg-[#E3F2FD] rounded-xl px-3 py-2.5"><span className="w-11 h-11 rounded-full grid place-items-center text-[22px] text-white shrink-0" style={{background:createColor}}>{createEmoji}</span><div className="min-w-0"><p className="font-semibold truncate [overflow-wrap:anywhere]">{createName.trim()||"Je naam"}</p><p className="text-xs text-[#5F7A96]">Je krijgt straks een uniek nummer zoals CB-482913</p></div></div>
                  {loginError && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{loginError}</p>}
                  <button disabled={!createName.trim()||authBusy} onClick={handleCreateAccount} className="w-full bg-[#1E88E5] hover:bg-[#1565C0] disabled:opacity-50 text-white py-3 rounded-full font-semibold">{authBusy?"Bezig…":"Maak account"}</button>
                  <p className="text-xs text-center text-[#5F7A96]">Elk account krijgt een uniek ChatBird-nummer. Geen twee nummers zijn hetzelfde.</p>
                </div>
              ) : (
                <div className="mt-5 space-y-4">
                  <p className="text-sm text-[#5F7A96]">Typ het nummer dat je bij het aanmaken kreeg, bijvoorbeeld <strong className="text-[#1565C0]">CB-482913</strong>.</p>
                  <div><label className="text-sm font-semibold block mb-1.5" htmlFor="loginNumber">ChatBird-nummer</label><input id="loginNumber" value={loginNumber} onChange={e=>setLoginNumber(e.target.value.toUpperCase())} onKeyDown={e=>{if(e.key==="Enter") handleLogin();}} placeholder="CB-482913" className="w-full border border-[#BBDEFB] rounded-xl px-3.5 py-3 outline-none focus:border-[#1E88E5] tracking-widest font-bold text-[#1565C0] uppercase"/></div>
                  {loginError && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{loginError}</p>}
                  <button disabled={!loginNumber.trim()||authBusy} onClick={handleLogin} className="w-full bg-[#1E88E5] hover:bg-[#1565C0] disabled:opacity-50 text-white py-3 rounded-full font-semibold">{authBusy?"Bezig…":"Inloggen"}</button>
                  <button onClick={()=>setAuthMode("create")} className="w-full text-sm text-[#1565C0] font-medium">Nog geen nummer? Maak een nieuw account</button>
                  {accounts.length>0 && <p className="text-xs text-center text-[#5F7A96]">Er zijn al {accounts.length} account(s) in deze app. Vraag een vriend om zijn of haar nummer.</p>}
                </div>
              )}
              {apiDown && <p className="mt-4 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-center">Opslaan is tijdelijk niet beschikbaar. Probeer het zo opnieuw.</p>}
              {loading && <p className="mt-3 text-xs text-center text-[#5F7A96]">Accounts laden…</p>}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="h-full w-full bg-[#BBDEFB] overflow-x-clip flex flex-col">
      <div className="flex-1 min-h-0 w-full max-w-[1600px] mx-auto flex bg-white shadow-[0_6px_30px_rgba(0,0,0,.18)] overflow-hidden">
        {/* LEFT */}
        <aside className={`${hasSelection ? "hidden md:flex" : "flex"} w-full md:w-[360px] lg:w-[400px] shrink-0 flex-col bg-white border-r border-[#BBDEFB] min-w-0`}>
          <div className="bg-[#1565C0] px-3 py-2.5 flex items-center justify-between shrink-0">
            <button onClick={()=>setShowProfile(true)} className="flex items-center gap-2.5 min-w-0 text-left">
              <div className="relative shrink-0"><div className="w-10 h-10 rounded-full grid place-items-center text-[20px] text-white" style={{background:me.color}}>{me.emoji}</div><span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-[#1565C0] rounded-full"/></div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-white font-semibold leading-tight"><span>🐦</span> ChatBird</div>
                <div className="text-[12px] text-white/90 leading-tight truncate [overflow-wrap:anywhere]">{me.name} • {me.number}</div>
              </div>
            </button>
            <div className="flex items-center gap-1 shrink-0">
              <button onClick={()=>{setShowAdd(true); setAddError(null);}} title="Nieuw contact via nummer" aria-label="Nieuw contact via nummer" className="w-9 h-9 grid place-items-center rounded-full text-white hover:bg-white/15"><UserPlus className="w-5 h-5"/></button>
              <button onClick={handleLogout} title="Uitloggen" aria-label="Uitloggen" className="w-9 h-9 grid place-items-center rounded-full text-white hover:bg-white/15"><LogOut className="w-5 h-5"/></button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex bg-[#E3F2FD] p-1.5 gap-1 shrink-0" role="tablist" aria-label="Hoofdmenu">
            {([["chats","Chats"],["kanalen","Kanalen"],["oproepen","Oproepen"]] as const).map(([key,label])=>(
              <button key={key} role="tab" aria-selected={mainTab===key} onClick={()=>setMainTab(key)} className={`flex-1 py-2 rounded-full text-sm font-semibold ${mainTab===key?"bg-[#1565C0] text-white shadow":"text-[#1565C0] hover:bg-white/70"}`}>{label}{key==="kanalen" && channels.length>0 ? ` (${channels.length})` : ""}</button>
            ))}
          </div>

          {mainTab==="chats" && (
            <>
              <div className="p-2 bg-white border-b border-[#E3F2FD] flex gap-2">
                <label className="flex flex-1 items-center gap-2 bg-[#E3F2FD] rounded-lg px-3 py-2">
                  <Search className="w-4 h-4 text-[#5F7A96] shrink-0"/>
                  <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Zoeken in chats" className="bg-transparent outline-none text-[14px] w-full placeholder:text-[#5F7A96]" />
                  {search && <button onClick={()=>setSearch("")} aria-label="Zoekopdracht wissen"><X className="w-4 h-4 text-[#5F7A96]"/></button>}
                </label>
                <button onClick={()=>{setShowAdd(true); setAddError(null);}} className="shrink-0 bg-[#1E88E5] text-white text-[13px] font-semibold px-3 rounded-lg flex items-center gap-1"><Plus className="w-4 h-4"/> Nieuw contact</button>
              </div>
              <div className="px-3 py-2 bg-[#E3F2FD] flex items-center justify-between">
                <p className="text-[12px] text-[#1565C0] font-medium">Jouw nummer: <strong>{me.number}</strong></p>
                <button onClick={()=>{ const el=document.getElementById("my-number-text"); if(el){ const r=document.createRange(); r.selectNodeContents(el); const s=window.getSelection(); s?.removeAllRanges(); s?.addRange(r); document.execCommand("copy"); } setToast("Nummer geselecteerd — kopieer het en deel het met vrienden"); }} className="text-[12px] text-[#1565C0] font-semibold flex items-center gap-1"><Copy className="w-3.5 h-3.5"/> Kopieer</button>
              </div>
              <span id="my-number-text" className="sr-only">{me.number}</span>
              {apiDown && <div className="mx-2 mt-2 bg-amber-50 border border-amber-200 text-amber-800 text-[12px] rounded-lg px-3 py-2">Opslaan is tijdelijk niet beschikbaar. Je kunt wel blijven chatten in deze sessie.</div>}
              <div className="flex-1 overflow-y-auto scroll-thin min-h-0">
                {loading ? <div className="p-6 text-center text-sm text-[#5F7A96]">Chats laden…</div> : filteredChats.length===0 ? (
                  <div className="p-6 text-center">
                    <div className="text-[44px]">🐦</div>
                    <p className="font-semibold mt-2">Nog geen chats</p>
                    <p className="text-sm text-[#5F7A96] mt-1 leading-relaxed">Deel je nummer en voeg elkaar toe via nummer.<br/>Alleen echte accounts die in de app zijn gemaakt, verschijnen hier.</p>
                    <button onClick={()=>{setShowAdd(true); setAddError(null);}} className="mt-4 bg-[#1E88E5] text-white px-5 py-2.5 rounded-full text-sm font-semibold">Voeg toe via nummer</button>
                    <p className="text-xs text-[#5F7A96] mt-3">Jouw nummer: <strong className="text-[#1565C0]">{me.number}</strong></p>
                  </div>
                ) : filteredChats.map(c=>{
                  const otherNum = c.participants.find(p=>p!==me.number) || "";
                  const other = accounts.find(a=>a.number===otherNum);
                  const lm = c.messages[c.messages.length-1];
                  const unread = c.messages.filter(m=>m.senderNumber!==me.number && !m.read).length;
                  const active = c.id===selectedChatId;
                  return (
                    <div key={c.id} className={`relative flex items-center ${active?"bg-[#E3F2FD]":"hover:bg-[#F2F8FF]"}`}>
                      <button onClick={()=>{setSelectedChatId(c.id); setSelectedChannelId(null); setShowEmoji(false); setShowAttach(false);}} className="flex-1 flex items-center gap-3 px-3 py-3 text-left border-b border-[#E3F2FD] min-w-0">
                        <div className="relative shrink-0">
                          <div className="w-12 h-12 rounded-full grid place-items-center text-[22px] text-white font-semibold" style={{background:other?.color||"#1E88E5"}}>{other?.emoji||"🐦"}</div>
                          {other?.online && <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full"/>}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline justify-between gap-2"><span className="font-medium truncate [overflow-wrap:anywhere]">{other?.name||otherNum}</span><span className={`text-[12px] shrink-0 ${unread?"text-[#1E88E5] font-semibold":"text-[#5F7A96]"}`}>{lm?.time||""}</span></div>
                          <div className="flex items-center justify-between gap-2 mt-0.5">
                            <p className="text-[13px] text-[#5F7A96] truncate [overflow-wrap:anywhere]">{lm ? `${lm.photo?"📷 Foto: ":""}${lm.senderNumber===me.number?"Jij: ":""}${lm.text}` : "Nog geen berichten"}</p>
                            {unread>0 && <span className="shrink-0 min-w-[20px] h-5 px-1.5 grid place-items-center bg-[#1E88E5] text-white text-[12px] font-semibold rounded-full">{unread}</span>}
                          </div>
                          <p className="text-[11px] text-[#5F7A96] truncate mt-0.5">{otherNum} • {other?.online ? "Online" : other?.lastSeen || "Offline"}</p>
                        </div>
                      </button>
                      <button onClick={()=>setDeleteChatConfirm(c)} aria-label={`Chat met ${other?.name||otherNum} verwijderen`} className="mr-2 w-8 h-8 grid place-items-center rounded-full text-[#90A4B8] hover:text-red-600 hover:bg-red-50 shrink-0"><Trash2 className="w-4 h-4"/></button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {mainTab==="kanalen" && (
            <>
              <div className="p-2 bg-white border-b border-[#E3F2FD] flex gap-2">
                <label className="flex flex-1 items-center gap-2 bg-[#E3F2FD] rounded-lg px-3 py-2">
                  <Search className="w-4 h-4 text-[#5F7A96] shrink-0"/>
                  <input value={channelSearch} onChange={e=>setChannelSearch(e.target.value)} placeholder="Zoeken in kanalen op naam" className="bg-transparent outline-none text-[14px] w-full placeholder:text-[#5F7A96]" />
                  {channelSearch && <button onClick={()=>setChannelSearch("")} aria-label="Zoekopdracht wissen"><X className="w-4 h-4 text-[#5F7A96]"/></button>}
                </label>
                <button onClick={()=>{setShowNewChannel(true); setChError(null);}} className="shrink-0 bg-[#1E88E5] text-white text-[13px] font-semibold px-3 rounded-lg flex items-center gap-1"><Plus className="w-4 h-4"/> Nieuw kanaal</button>
              </div>
              <div className="flex-1 overflow-y-auto scroll-thin min-h-0">
                {loading ? <div className="p-6 text-center text-sm text-[#5F7A96]">Kanalen laden…</div> : (
                  <>
                    {filteredChannels.length===0 && !channelSearch.trim() ? (
                      <div className="p-5 text-center">
                        <div className="text-[40px]">📣</div>
                        <p className="font-semibold mt-1">Nog geen kanalen</p>
                        <p className="text-sm text-[#5F7A96] mt-1 leading-relaxed">Er zijn nog geen kanalen aangemaakt. Maak zelf een kanaal aan — zonder bot-berichten, alleen echte berichten van echte accounts.</p>
                        <button onClick={()=>{setShowNewChannel(true); setChError(null);}} className="mt-4 bg-[#1E88E5] text-white px-5 py-2.5 rounded-full text-sm font-semibold">Nieuw kanaal maken</button>
                      </div>
                    ) : filteredChannels.length===0 ? (
                      <div className="p-6 text-center text-sm text-[#5F7A96]">Geen kanaal gevonden voor “{channelSearch}”.</div>
                    ) : filteredChannels.map(ch=>{
                      const admin = accounts.find(a=>a.number===ch.adminNumber);
                      const last = ch.messages[ch.messages.length-1];
                      const following = ch.followers.includes(me.number);
                      const active = ch.id===selectedChannelId;
                      return (
                        <div key={ch.id} className={`flex items-center gap-2 px-2 py-2 border-b border-[#E3F2FD] ${active?"bg-[#E3F2FD]":"hover:bg-[#F2F8FF]"}`}>
                          <button onClick={()=>{setSelectedChannelId(ch.id); setSelectedChatId(null); setShowMembers(false);}} className="flex-1 flex items-center gap-3 text-left min-w-0 px-1 py-1">
                            <div className="w-12 h-12 rounded-full grid place-items-center text-[24px] text-white shrink-0" style={{background:ch.color}}>{ch.emoji}</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5"><span className="font-medium truncate [overflow-wrap:anywhere]">{ch.name}</span>{ch.visibility==="privé" ? <Lock className="w-3.5 h-3.5 text-[#5F7A96] shrink-0"/> : <Globe className="w-3.5 h-3.5 text-[#1E88E5] shrink-0"/>}</div>
                              <p className="text-[12px] text-[#5F7A96] truncate [overflow-wrap:anywhere]">{ch.followers.length} volger{ch.followers.length===1?"":"s"} • Beheerder: {admin?.name||ch.adminNumber}</p>
                              <p className="text-[13px] text-[#5F7A96] truncate [overflow-wrap:anywhere]">{last ? `${last.photo?"📷 Foto: ":""}${last.text||"Foto"}` : "Nog geen berichten"}</p>
                            </div>
                          </button>
                          <button disabled={channelBusy} onClick={()=>toggleFollow(ch)} className={`shrink-0 px-3 py-1.5 rounded-full text-[12px] font-semibold ${following?"bg-white border border-[#BBDEFB] text-[#1565C0]":"bg-[#1E88E5] text-white"}`}>{following?"Ontvolgen":"Volgen"}</button>
                        </div>
                      );
                    })}
                    {!channelSearch.trim() && (
                      <div className="p-3">
                        <p className="text-[12px] font-bold tracking-wide text-[#1565C0] px-1 mb-2">IDEEËN OM TE STARTEN — TIK OM AAN TE MAKEN</p>
                        <div className="space-y-2">
                          {EXAMPLE_CHANNELS.filter(ex=>!channels.some(c=>c.name.toLowerCase()===ex.name.toLowerCase())).map(ex=>(
                            <div key={ex.name} className="flex items-center gap-3 bg-[#F2F8FF] border border-[#BBDEFB] rounded-xl px-3 py-2.5">
                              <span className="w-10 h-10 rounded-full grid place-items-center text-[20px] text-white shrink-0" style={{background:ex.color}}>{ex.emoji}</span>
                              <div className="flex-1 min-w-0"><p className="font-medium text-sm [overflow-wrap:anywhere]">{ex.name} {ex.emoji}</p><p className="text-[12px] text-[#5F7A96] [overflow-wrap:anywhere]">{ex.description}</p></div>
                              <button disabled={chBusy} onClick={()=>handleCreateChannel(ex)} className="shrink-0 bg-[#1565C0] text-white text-[12px] font-semibold px-3 py-1.5 rounded-full">Maak aan</button>
                            </div>
                          ))}
                        </div>
                        <p className="text-[11px] text-[#5F7A96] mt-2 px-1">Deze voorbeeldkanalen worden pas aangemaakt als jij erop tikt. Ze bevatten geen bot-berichten.</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </>
          )}

          {mainTab==="oproepen" && (
            <div className="flex-1 overflow-y-auto scroll-thin min-h-0">
              {loading ? <div className="p-6 text-center text-sm text-[#5F7A96]">Oproepen laden…</div> : sortedCalls.filter(c=>c.fromNumber===me.number||c.toNumber===me.number).length===0 ? (
                <div className="p-6 text-center"><div className="text-[40px]">📞</div><p className="font-semibold mt-2">Nog geen oproepen</p><p className="text-sm text-[#5F7A96] mt-1">Bel iemand vanuit een chat via de telefoon- of videoknop.</p></div>
              ) : sortedCalls.filter(c=>c.fromNumber===me.number||c.toNumber===me.number).map(c=>{
                const otherNum = c.fromNumber===me.number?c.toNumber:c.fromNumber;
                const other = accounts.find(a=>a.number===otherNum);
                const date = new Date(c.createdAt);
                return (
                  <div key={c.id} className="flex items-center gap-3 px-3 py-3 border-b border-[#E3F2FD]">
                    <div className="w-11 h-11 rounded-full grid place-items-center text-[20px] text-white shrink-0" style={{background:other?.color||"#1E88E5"}}>{other?.emoji||"🐦"}</div>
                    <div className="flex-1 min-w-0"><p className="font-medium truncate [overflow-wrap:anywhere]">{other?.name||otherNum}</p><p className="text-[12px] text-[#5F7A96]">{c.type==="video"?"Video":"Audio"} • {callStatusLabel(c)} • {c.fromNumber===me.number?"Uitgaand":"Inkomend"}</p></div>
                    <span className="text-[12px] text-[#5F7A96] shrink-0">{date.toLocaleDateString("nl-NL",{day:"numeric",month:"short"})} {date.toLocaleTimeString("nl-NL",{hour:"2-digit",minute:"2-digit"})}</span>
                  </div>
                );
              })}
            </div>
          )}

          <div className="px-4 py-2.5 border-t border-[#E3F2FD] flex items-center gap-2 text-[12px] text-[#5F7A96]"><Lock className="w-3.5 h-3.5"/> Alleen echte accounts. Geen bots in ChatBird.</div>
        </aside>

        {/* RIGHT */}
        <main className={`${hasSelection ? "flex" : "hidden md:flex"} flex-1 flex-col min-w-0 bg-[#E3F2FD] relative`}>
          {!selectedChat && !selectedChannel ? (
            <div className="flex-1 grid place-items-center p-6 text-center bg-[#F2F8FF]">
              <div><div className="w-20 h-20 mx-auto rounded-full bg-[#1E88E5]/10 grid place-items-center text-[44px]">🐦</div><h2 className="text-[28px] font-light mt-5 text-[#1565C0]">ChatBird</h2><p className="text-[#5F7A96] mt-2 max-w-[460px]">Ingelogd als <strong className="text-[#1565C0]">{me.name}</strong> ({me.number}).<br/>Deel je nummer met vrienden en voeg elkaar toe via nummer.</p><div className="flex gap-2 justify-center flex-wrap mt-5"><button onClick={()=>{setMainTab("chats"); setShowAdd(true); setAddError(null);}} className="bg-[#1E88E5] text-white px-5 py-2.5 rounded-full text-sm font-medium">Voeg toe via nummer</button><button onClick={()=>{setMainTab("kanalen"); setShowNewChannel(true);}} className="bg-white border border-[#BBDEFB] text-[#1565C0] px-5 py-2.5 rounded-full text-sm font-medium">Nieuw kanaal</button></div></div>
            </div>
          ) : selectedChannel ? (
            <>
              <header data-safe-area-sticky-top style={{top:"var(--safe-area-inset-top)"}} className="bg-[#E3F2FD] px-3 py-2 flex items-center gap-3 shrink-0 z-10 border-b border-[#BBDEFB]">
                <button className="md:hidden w-9 h-9 grid place-items-center rounded-full hover:bg-black/5" aria-label="Terug naar lijst" onClick={()=>setSelectedChannelId(null)}><ArrowLeft className="w-5 h-5"/></button>
                <div className="w-10 h-10 rounded-full grid place-items-center text-[20px] text-white shrink-0" style={{background:selectedChannel.color}}>{selectedChannel.emoji}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate [overflow-wrap:anywhere] flex items-center gap-1.5">{selectedChannel.name} {selectedChannel.visibility==="privé" ? <Lock className="w-3.5 h-3.5"/> : <Globe className="w-3.5 h-3.5 text-[#1E88E5]"/>}</div>
                  <div className="text-[12px] text-[#5F7A96] truncate">{selectedChannel.followers.length} volger{selectedChannel.followers.length===1?"":"s"} • Beheerder: {accounts.find(a=>a.number===selectedChannel.adminNumber)?.name||selectedChannel.adminNumber}</div>
                </div>
                <button onClick={()=>setShowMembers(v=>!v)} className={`shrink-0 px-3 py-1.5 rounded-full text-[12px] font-semibold flex items-center gap-1 ${showMembers?"bg-[#1565C0] text-white":"bg-white border border-[#BBDEFB] text-[#1565C0]"}`}><Users className="w-4 h-4"/> Leden</button>
                <button disabled={channelBusy} onClick={()=>toggleFollow(selectedChannel)} className={`shrink-0 px-3 py-1.5 rounded-full text-[12px] font-semibold ${isChannelFollower?"bg-white border border-[#BBDEFB] text-[#1565C0]":"bg-[#1E88E5] text-white"}`}>{isChannelFollower?"Ontvolgen":"Volgen"}</button>
              </header>

              {showMembers && (
                <div className="bg-white border-b border-[#BBDEFB] px-4 py-3 shrink-0 max-h-[180px] overflow-y-auto scroll-thin">
                  <p className="text-sm font-semibold mb-2">Wie volgt dit kanaal? ({selectedChannel.followers.length})</p>
                  {selectedChannel.followers.length===0 ? <p className="text-sm text-[#5F7A96]">Nog geen volgers.</p> : (
                    <div className="space-y-1.5">{selectedChannel.followers.map(n=>{ const a=accounts.find(x=>x.number===n); return (<div key={n} className="flex items-center gap-2 text-sm"><span className="w-7 h-7 rounded-full grid place-items-center text-[14px] text-white shrink-0" style={{background:a?.color||"#1E88E5"}}>{a?.emoji||"🐦"}</span><span className="font-medium [overflow-wrap:anywhere]">{a?.name||n}</span><span className="text-[#5F7A96] text-[12px]">{n}</span>{n===selectedChannel.adminNumber && <span className="text-[11px] bg-[#E3F2FD] text-[#1565C0] font-semibold px-2 py-0.5 rounded-full">Beheerder</span>}{n===me.number && <span className="text-[11px] text-[#5F7A96]">(jij)</span>}</div>); })}</div>
                  )}
                  <p className="text-[12px] text-[#5F7A96] mt-2">{selectedChannel.description || "Geen beschrijving."}</p>
                </div>
              )}

              <div className="flex-1 overflow-y-auto scroll-thin chat-pattern px-3 sm:px-8 lg:px-16 py-4 min-h-0">
                <div className="max-w-[820px] mx-auto">
                  <div className="mx-auto w-fit bg-[#FFF8E1] text-[#5F7A96] text-[12px] px-3 py-1.5 rounded-lg shadow-sm mb-4 text-center [overflow-wrap:anywhere]">{selectedChannel.description || `Kanaal ${selectedChannel.name}`} • Alleen de beheerder plaatst berichten</div>
                  {selectedChannel.messages.length===0 ? (
                    <div className="bg-white rounded-2xl p-6 text-center shadow-sm"><div className="text-[36px]">{selectedChannel.emoji}</div><p className="font-semibold mt-2">Nog geen berichten in dit kanaal</p><p className="text-sm text-[#5F7A96] mt-1">{isChannelAdmin ? "Jij bent beheerder — plaats het eerste bericht of foto hieronder." : "Volg dit kanaal en reageer met een emoji zodra de beheerder iets plaatst."}</p></div>
                  ) : selectedChannel.messages.map(m=>{
                    const sender = accounts.find(a=>a.number===m.senderNumber);
                    const photo = photoById(m.photo);
                    return (
                      <div key={m.id} className="mb-3">
                        <div className="bg-white rounded-xl shadow-[0_1px_1px_rgba(0,0,0,.12)] px-3 pt-2.5 pb-2 max-w-[92%] sm:max-w-[78%]">
                          <div className="flex items-center gap-2"><span className="w-6 h-6 rounded-full grid place-items-center text-[13px] text-white" style={{background:sender?.color||"#1E88E5"}}>{sender?.emoji||"🐦"}</span><span className="text-[12px] font-semibold text-[#1565C0] [overflow-wrap:anywhere]">{sender?.name||m.senderNumber}</span><span className="text-[11px] text-[#5F7A96]">Beheerder</span><span className="ml-auto text-[11px] text-[#5F7A96]">{m.time}</span></div>
                          {photo && <div className="mt-2"><PhotoCard photo={photo} onClick={()=>setViewingPhoto({photoId:photo.id,caption:m.text})}/></div>}
                          {m.text && <p className="text-[14.2px] leading-[1.35] whitespace-pre-wrap [overflow-wrap:anywhere] mt-2">{m.text}</p>}
                          <div className="flex items-center gap-1.5 flex-wrap mt-2.5">
                            {REACTION_EMOJIS.map(e=>{
                              const rec = (m.reactions||[]).find(r=>r.emoji===e);
                              const count = rec?.numbers.length||0;
                              const mine = !!(rec?.numbers.includes(me.number));
                              return <button key={e} disabled={channelBusy} onClick={()=>toggleChannelReaction(m.id,e)} aria-label={`Reageer met ${e}`} className={`px-2.5 py-1 rounded-full text-[13px] border flex items-center gap-1 ${mine?"bg-[#E3F2FD] border-[#1E88E5] font-semibold":"bg-[#F2F8FF] border-[#BBDEFB]"}`}><span>{e}</span>{count>0 && <span>{count}</span>}</button>;
                            })}
                          </div>
                          {(m.reactions||[]).length>0 && <p className="text-[11px] text-[#5F7A96] mt-1.5 [overflow-wrap:anywhere]">Reacties van: {(m.reactions||[]).flatMap(r=>r.numbers.map(n=>accounts.find(a=>a.number===n)?.name||n)).join(", ")}</p>}
                        </div>
                      </div>
                    );
                  })}
                  <div ref={channelBottomRef}/>
                </div>
              </div>

              <footer className="bg-[#E3F2FD] px-2 sm:px-3 py-2 shrink-0 relative border-t border-[#BBDEFB]">
                {isChannelAdmin ? (
                  <>
                    {showPhotoPicker && photoTarget==="channel" && (
                      <div className="absolute left-2 right-2 bottom-[68px] bg-white rounded-2xl shadow-2xl border p-3 pop-in z-20 max-h-[420px] overflow-y-auto scroll-thin">
                        <div className="flex items-center justify-between"><p className="font-semibold">Foto kiezen</p><button onClick={()=>setShowPhotoPicker(false)} aria-label="Foto-kiezer sluiten"><X className="w-5 h-5"/></button></div>
                        <p className="text-[12px] text-[#5F7A96] mt-0.5">Ingebouwde ChatBird-galerij — geen upload nodig.</p>
                        <div className="flex gap-1.5 flex-wrap mt-2">{GALLERY_CATS.map(c=>(<button key={c} onClick={()=>setPhotoCat(c)} className={`px-2.5 py-1 rounded-full text-[12px] font-medium ${photoCat===c?"bg-[#1565C0] text-white":"bg-[#E3F2FD] text-[#1565C0]"}`}>{c}</button>))}</div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">{GALLERY.filter(g=>photoCat==="Alles"||g.category===photoCat).map(g=>(<div key={g.id} className={`rounded-xl overflow-hidden border-2 ${selectedPhotoId===g.id?"border-[#1565C0]":"border-transparent"}`}><button type="button" onClick={()=>setSelectedPhotoId(g.id)} className="w-full text-left"><div className="aspect-[4/3] flex flex-col items-center justify-center" style={{background:g.bg}}><span className="text-[36px]">{g.emoji}</span><span className="text-[11px] font-semibold text-white bg-black/25 px-2 py-0.5 rounded-full mt-1 max-w-[92%] text-center [overflow-wrap:anywhere]">{g.title}</span></div></button></div>))}</div>
                        <label className="block text-sm font-medium mt-3" htmlFor="channelPhotoCaption">Onderschrift (optioneel)</label>
                        <input id="channelPhotoCaption" value={photoCaption} onChange={e=>setPhotoCaption(e.target.value)} placeholder="Schrijf iets bij deze foto…" className="w-full mt-1 border border-[#BBDEFB] rounded-xl px-3 py-2.5 outline-none focus:border-[#1E88E5]"/>
                        <button disabled={!selectedPhotoId} onClick={confirmPhotoSend} className="mt-3 w-full bg-[#1E88E5] disabled:opacity-50 text-white py-2.5 rounded-full font-semibold">Foto in kanaal plaatsen</button>
                      </div>
                    )}
                    <div className="flex items-end gap-1 sm:gap-2 max-w-[1100px] mx-auto">
                      <button onClick={()=>openPhotoPicker("channel")} aria-label="Foto kiezen uit galerij" className="w-10 h-10 shrink-0 grid place-items-center rounded-full text-[#1565C0] hover:bg-black/5"><ImageIcon className="w-5 h-5"/></button>
                      <div className="flex-1 bg-white rounded-lg px-3 py-2 min-h-[42px] flex items-center shadow-sm"><input value={channelInput} onChange={e=>setChannelInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault(); postChannelMessage(channelInput);}}} placeholder="Bericht als beheerder…" className="w-full outline-none text-[15px] bg-transparent" aria-label="Kanaalbericht typen"/></div>
                      <button onClick={()=>postChannelMessage(channelInput)} disabled={!channelInput.trim()} aria-label="Verzenden" className="w-10 h-10 shrink-0 grid place-items-center rounded-full bg-[#1E88E5] disabled:opacity-50 text-white hover:bg-[#1565C0] shadow"><Send className="w-5 h-5"/></button>
                    </div>
                    <p className="text-center text-[11px] text-[#5F7A96] mt-1">Alleen jij als beheerder kunt hier posten. Volgers reageren met emoji.</p>
                  </>
                ) : (
                  <div className="max-w-[1100px] mx-auto bg-white rounded-lg px-3 py-2.5 flex items-center gap-2 text-sm text-[#5F7A96]"><Megaphone className="w-4 h-4 text-[#1E88E5] shrink-0"/><span>Alleen de beheerder plaatst berichten in dit kanaal. Reageer met een emoji op een bericht — tik op ❤️ 👍 🔥 😂 😮 🎉.</span></div>
                )}
              </footer>
            </>
          ) : selectedChat ? (
            <>
              <header data-safe-area-sticky-top style={{top:"var(--safe-area-inset-top)"}} className="bg-[#E3F2FD] px-3 py-2 flex items-center gap-3 shrink-0 z-10 border-b border-[#BBDEFB]">
                <button className="md:hidden w-9 h-9 grid place-items-center rounded-full hover:bg-black/5" aria-label="Terug naar chatlijst" onClick={()=>setSelectedChatId(null)}><ArrowLeft className="w-5 h-5"/></button>
                <div className="w-10 h-10 rounded-full grid place-items-center text-[20px] text-white font-semibold shrink-0" style={{background:otherAccount?.color||"#1E88E5"}}>{otherAccount?.emoji||"🐦"}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate [overflow-wrap:anywhere]">{otherAccount?.name||otherNumber}</div>
                  <div className="text-[12px] text-[#5F7A96] truncate">{otherAccount?.online ? <span className="text-green-600 font-medium">● Online</span> : otherAccount?.lastSeen || otherNumber}</div>
                </div>
                <button onClick={()=>startCall("audio")} aria-label="Bellen" title="Bellen" className="w-9 h-9 grid place-items-center rounded-full hover:bg-[#BBDEFB]/60 text-[#1565C0]"><Phone className="w-5 h-5"/></button>
                <button onClick={()=>startCall("video")} aria-label="Videobellen" title="Videobellen" className="w-9 h-9 grid place-items-center rounded-full hover:bg-[#BBDEFB]/60 text-[#1565C0]"><Video className="w-5 h-5"/></button>
                <button onClick={()=>setToast("Menu (demo)")} aria-label="Meer opties" className="w-9 h-9 grid place-items-center rounded-full hover:bg-[#BBDEFB]/60 text-[#1565C0]"><MoreVertical className="w-5 h-5"/></button>
              </header>

              <div className="flex-1 overflow-y-auto scroll-thin chat-pattern px-3 sm:px-8 lg:px-16 py-4 min-h-0">
                <div className="max-w-[820px] mx-auto">
                  <div className="mx-auto w-fit bg-[#FFF8E1] text-[#5F7A96] text-[12px] px-3 py-1.5 rounded-lg shadow-sm mb-4 text-center">Gesprek met {otherAccount?.name||otherNumber} • {otherNumber}</div>
                  {selectedChat.messages.length===0 && <div className="bg-white rounded-2xl p-5 text-center shadow-sm"><p className="font-semibold">Nog geen berichten</p><p className="text-sm text-[#5F7A96] mt-1">Stuur het eerste bericht — of kies een foto uit de ingebouwde galerij via 📎 / 🖼️.</p></div>}
                  {selectedChat.messages.map(m=>{
                    const mine = m.senderNumber===me.number;
                    const photo = photoById(m.photo);
                    return (
                      <div key={m.id} className={`group flex ${mine?"justify-end":"justify-start"} mb-1.5`}>
                        <div className={`relative max-w-[85%] sm:max-w-[68%] px-2.5 pt-1.5 pb-1 rounded-lg shadow-[0_1px_1px_rgba(0,0,0,.12)] ${mine?"bg-[#D6EAF8] rounded-tr-none":"bg-white rounded-tl-none"}`}>
                          {!mine && <div className="text-[12px] font-semibold text-[#1565C0] mb-0.5 [overflow-wrap:anywhere]">{otherAccount?.name||m.senderNumber}</div>}
                          {photo && <div className="mb-1.5"><PhotoCard photo={photo} onClick={()=>setViewingPhoto({photoId:photo.id,caption:m.text})}/></div>}
                          <div className="flex items-end gap-2">
                            <p className="text-[14.2px] leading-[1.35] whitespace-pre-wrap [overflow-wrap:anywhere]">{m.text}</p>
                            <span className="flex items-center gap-1 shrink-0 text-[11px] text-[#5F7A96] pb-0.5">{m.time}{mine && (m.read ? <CheckCheck className="w-4 h-4 text-[#1E88E5]"/> : <Check className="w-4 h-4 text-[#5F7A96]"/>)}</span>
                          </div>
                          <button onClick={()=>setDeleteConfirm({chatId:selectedChat.id,msgId:m.id,text:m.text})} aria-label="Bericht verwijderen" title="Bericht verwijderen" className="absolute -top-2 -right-2 w-6 h-6 bg-white shadow rounded-full grid place-items-center opacity-0 group-hover:opacity-100 focus:opacity-100 transition text-[#5F7A96] hover:text-red-600"><Trash2 className="w-3.5 h-3.5"/></button>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={bottomRef}/>
                </div>
              </div>

              <footer className="bg-[#E3F2FD] px-2 sm:px-3 py-2 shrink-0 relative border-t border-[#BBDEFB]">
                {isRecording && (
                  <div className="absolute left-0 right-0 -top-11 bg-white border-t border-[#BBDEFB] px-4 py-2 flex items-center justify-between shadow"><span className="flex items-center gap-2 text-sm text-red-600"><span className="recording w-2.5 h-2.5 rounded-full bg-red-600"/> Opnemen… {Math.floor(recSecs/60)}:{String(recSecs%60).padStart(2,"0")}</span><button onClick={stopRecording} className="flex items-center gap-1 bg-[#1E88E5] text-white px-3 py-1.5 rounded-full text-sm"><Square className="w-3.5 h-3.5"/> Stop & verzend</button></div>
                )}
                {showAttach && (
                  <div className="absolute left-2 bottom-[68px] bg-white rounded-xl shadow-xl border p-2 w-[210px] pop-in z-20">
                    <p className="px-2 py-1 text-[12px] text-[#5F7A96] font-medium">Bijlage kiezen</p>
                    <button onClick={()=>openPhotoPicker("chat")} className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-[#E3F2FD] text-left text-sm"><ImageIcon className="w-4 h-4 text-[#1E88E5]"/>Foto uit galerij</button>
                    <button onClick={()=>sendAttachment("📄 Document")} className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-[#E3F2FD] text-left text-sm"><FileText className="w-4 h-4 text-[#1E88E5]"/>Document verzenden</button>
                    <button onClick={()=>sendAttachment("📸 Foto via camera")} className="w-full flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-[#E3F2FD] text-left text-sm"><Camera className="w-4 h-4 text-[#1E88E5]"/>Camera (demo)</button>
                    <p className="px-2 py-1 text-[11px] text-[#5F7A96]">Foto’s kies je uit de ingebouwde galerij — geen upload nodig.</p>
                  </div>
                )}
                {showPhotoPicker && photoTarget==="chat" && (
                  <div className="absolute left-2 right-2 bottom-[68px] bg-white rounded-2xl shadow-2xl border p-3 pop-in z-20 max-h-[420px] overflow-y-auto scroll-thin">
                    <div className="flex items-center justify-between"><p className="font-semibold">Foto kiezen</p><button onClick={()=>setShowPhotoPicker(false)} aria-label="Foto-kiezer sluiten"><X className="w-5 h-5"/></button></div>
                    <p className="text-[12px] text-[#5F7A96] mt-0.5">Ingebouwde ChatBird-galerij met 24 foto’s — geen upload, geen externe links.</p>
                    <div className="flex gap-1.5 flex-wrap mt-2">{GALLERY_CATS.map(c=>(<button key={c} onClick={()=>setPhotoCat(c)} className={`px-2.5 py-1 rounded-full text-[12px] font-medium ${photoCat===c?"bg-[#1565C0] text-white":"bg-[#E3F2FD] text-[#1565C0]"}`}>{c}</button>))}</div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-3">{GALLERY.filter(g=>photoCat==="Alles"||g.category===photoCat).map(g=>(<div key={g.id} className={`rounded-xl overflow-hidden border-2 ${selectedPhotoId===g.id?"border-[#1565C0]":"border-transparent"}`}><button type="button" onClick={()=>setSelectedPhotoId(g.id)} className="w-full text-left"><div className="aspect-[4/3] flex flex-col items-center justify-center" style={{background:g.bg}}><span className="text-[36px]">{g.emoji}</span><span className="text-[11px] font-semibold text-white bg-black/25 px-2 py-0.5 rounded-full mt-1 max-w-[92%] text-center [overflow-wrap:anywhere]">{g.title}</span></div></button></div>))}</div>
                    <label className="block text-sm font-medium mt-3" htmlFor="chatPhotoCaption">Onderschrift bij je foto</label>
                    <input id="chatPhotoCaption" value={photoCaption} onChange={e=>setPhotoCaption(e.target.value)} placeholder="Schrijf iets bij deze foto…" className="w-full mt-1 border border-[#BBDEFB] rounded-xl px-3 py-2.5 outline-none focus:border-[#1E88E5]"/>
                    <button disabled={!selectedPhotoId} onClick={confirmPhotoSend} className="mt-3 w-full bg-[#1E88E5] disabled:opacity-50 text-white py-2.5 rounded-full font-semibold">Foto versturen</button>
                  </div>
                )}
                <div className="flex items-end gap-1 sm:gap-2 max-w-[1100px] mx-auto">
                  <div className="relative">
                    <button onClick={()=>{setShowEmoji(v=>!v); setShowAttach(false);}} aria-label="Emoji kiezen" className={`w-10 h-10 shrink-0 grid place-items-center rounded-full ${showEmoji?"bg-[#1E88E5]/10 text-[#1E88E5]":"text-[#1565C0] hover:bg-black/5"}`}><Smile className="w-6 h-6"/></button>
                    {showEmoji && (
                      <div className="absolute left-0 bottom-[52px] bg-white rounded-2xl shadow-2xl border p-3 w-[min(320px,88vw)] pop-in z-20">
                        <div className="flex items-center justify-between mb-2"><p className="text-sm font-medium">Emoji</p><button onClick={()=>setShowEmoji(false)} aria-label="Emoji-kiezer sluiten"><X className="w-4 h-4"/></button></div>
                        <div className="grid grid-cols-8 gap-1 max-h-[180px] overflow-y-auto scroll-thin">{EMOJIS.map(e=>(<button key={e} onClick={()=>setInput(v=>v+e)} className="text-[22px] h-9 grid place-items-center rounded-lg hover:bg-[#E3F2FD]">{e}</button>))}</div>
                      </div>
                    )}
                  </div>
                  <button onClick={()=>{setShowAttach(v=>!v); setShowEmoji(false); setShowPhotoPicker(false);}} aria-label="Bijlage toevoegen" className={`w-10 h-10 shrink-0 grid place-items-center rounded-full ${showAttach?"bg-[#1E88E5]/10 text-[#1E88E5]":"text-[#1565C0] hover:bg-black/5"}`}><Paperclip className="w-5 h-5"/></button>
                  <button onClick={()=>openPhotoPicker("chat")} aria-label="Foto kiezen" title="Foto kiezen" className="w-10 h-10 shrink-0 grid place-items-center rounded-full text-[#1565C0] hover:bg-black/5"><ImageIcon className="w-5 h-5"/></button>
                  <div className="flex-1 bg-white rounded-lg px-3 py-2 min-h-[42px] flex items-center shadow-sm">
                    <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter" && !e.shiftKey){e.preventDefault(); sendMessage(input);}}} placeholder={`Bericht aan ${otherAccount?.name||otherNumber}`} className="w-full outline-none text-[15px] bg-transparent" aria-label="Bericht typen"/>
                  </div>
                  {input.trim() ? <button onClick={()=>sendMessage(input)} aria-label="Verzenden" className="w-10 h-10 shrink-0 grid place-items-center rounded-full bg-[#1E88E5] text-white hover:bg-[#1565C0] shadow"><Send className="w-5 h-5"/></button>
                  : <button onClick={()=>{ if(isRecording) stopRecording(); else {setIsRecording(true); setRecSecs(0);} }} aria-label={isRecording?"Opname stoppen":"Spraakbericht opnemen"} className={`w-10 h-10 shrink-0 grid place-items-center rounded-full ${isRecording?"bg-red-600 text-white":"bg-[#1E88E5] text-white hover:bg-[#1565C0]"} shadow`}><Mic className="w-5 h-5"/></button>}
                </div>
              </footer>
            </>
          ) : null}
        </main>
      </div>

      {toast && <div className="fixed left-1/2 -translate-x-1/2 bottom-6 z-[70] bg-[#0D1B2A] text-white text-sm px-4 py-2.5 rounded-full shadow-xl max-w-[92vw] text-center">{toast}</div>}

      {viewingPhoto && (()=>{ const p = photoById(viewingPhoto.photoId); if(!p) return null; return (
        <div className="fixed inset-0 overflow-y-auto bg-black/90 z-[95] pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex flex-col items-center justify-center p-4">
            <div className="w-full max-w-[560px]">
              <div className="flex justify-end mb-2"><button onClick={()=>setViewingPhoto(null)} className="bg-white text-black px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1"><X className="w-4 h-4"/> Sluiten</button></div>
              <PhotoCard photo={p} large />
              {viewingPhoto.caption && <p className="text-white text-center mt-3 text-[15px] whitespace-pre-wrap [overflow-wrap:anywhere]">{viewingPhoto.caption}</p>}
              <p className="text-white/60 text-center text-xs mt-1">ChatBird-galerij • {p.category}</p>
            </div>
          </div>
        </div>
      ); })()}

      {incomingCall && !(activeCall?.id===incomingCall.id && activeCall?.status==="accepted") && (
        <div className="fixed left-1/2 -translate-x-1/2 top-[max(1rem,var(--safe-area-inset-top))] z-[80] w-[min(420px,92vw)] bg-white rounded-2xl shadow-2xl border p-4 pop-in">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full grid place-items-center text-[24px] text-white shrink-0" style={{background:accounts.find(a=>a.number===incomingCall.fromNumber)?.color||"#1E88E5"}}>{accounts.find(a=>a.number===incomingCall.fromNumber)?.emoji||"🐦"}</div>
            <div className="flex-1 min-w-0"><p className="font-semibold flex items-center gap-1"><PhoneIncoming className="w-4 h-4 text-[#1E88E5]"/> Inkomende oproep</p><p className="text-sm text-[#5F7A96] truncate [overflow-wrap:anywhere]">{accounts.find(a=>a.number===incomingCall.fromNumber)?.name||incomingCall.fromNumber} • {incomingCall.type==="video"?"Video":"Audio"} • {incomingCall.fromNumber}</p></div>
          </div>
          <div className="flex gap-2 mt-4"><button onClick={()=>declineCall(incomingCall)} className="flex-1 bg-red-600 text-white py-2.5 rounded-full text-sm font-semibold">Weigeren</button><button onClick={acceptCall} className="flex-1 bg-green-600 text-white py-2.5 rounded-full text-sm font-semibold">Accepteren</button></div>
        </div>
      )}

      {activeCall && (
        <div className="fixed inset-0 overflow-y-auto bg-[#0B1E33] z-[90] pt-[max(1rem,var(--safe-area-inset-top))] pb-6 text-white">
          <div className="min-h-full flex flex-col items-center justify-between p-6 max-w-[520px] mx-auto w-full">
            <div className="text-center mt-6">
              <p className="text-sm text-white/70">{activeCall.type==="video" ? "Video-oproep" : "Audio-oproep"} • ChatBird</p>
              <div className="w-28 h-28 mx-auto mt-5 rounded-full grid place-items-center text-[56px] text-white shadow-2xl" style={{background:callOther?.color||"#1E88E5"}}>{callOther?.emoji||"🐦"}</div>
              <h2 className="text-2xl font-bold mt-4 [overflow-wrap:anywhere]">{callOther?.name||callOtherNumber}</h2>
              <p className="text-white/70 text-sm mt-1">{callOtherNumber}</p>
              <p className="mt-3 text-lg font-medium">{activeCall.status==="accepted" ? `Verbonden • ${formatCallTime(callSecs)}` : activeCall.fromNumber===me.number ? "Bellen..." : "Verbinden..."}</p>
              {activeCall.type==="video" && <div className="mt-5 w-full max-w-[380px] bg-[#16395E] border border-white/20 rounded-2xl aspect-video grid place-items-center text-center px-4"><div><div className="text-[40px]">{cameraOn ? (callOther?.emoji||"🐦") : "📷"}</div><p className="text-xs text-white/70 mt-1">{cameraOn ? "Camera placeholder — zo ziet de video eruit" : "Camera staat uit"}</p></div></div>}
              <div className="flex justify-center gap-2 mt-4 flex-wrap">{muted && <span className="text-xs bg-red-600 px-2.5 py-1 rounded-full">Gedempt</span>}{speaker && <span className="text-xs bg-[#1E88E5] px-2.5 py-1 rounded-full">Luidspreker aan</span>}{!cameraOn && activeCall.type==="video" && <span className="text-xs bg-white/20 px-2.5 py-1 rounded-full">Camera uit</span>}</div>
            </div>
            <div className="w-full mt-8">
              <div className="flex justify-center gap-3 flex-wrap">
                <button onClick={()=>setMuted(v=>!v)} aria-label={muted?"Dempen uitzetten":"Dempen"} className={`w-14 h-14 rounded-full grid place-items-center ${muted?"bg-white text-black":"bg-white/20"}`}>{muted ? <MicOff className="w-6 h-6"/> : <Mic className="w-6 h-6"/>}</button>
                {activeCall.type==="video" && <button onClick={()=>setCameraOn(v=>!v)} aria-label={cameraOn?"Camera uitzetten":"Camera aanzetten"} className={`w-14 h-14 rounded-full grid place-items-center ${cameraOn?"bg-white/20":"bg-white text-black"}`}>{cameraOn ? <Video className="w-6 h-6"/> : <VideoOff className="w-6 h-6"/>}</button>}
                <button onClick={()=>setSpeaker(v=>!v)} aria-label="Luidspreker" className={`w-14 h-14 rounded-full grid place-items-center ${speaker?"bg-[#1E88E5]":"bg-white/20"}`}><Volume2 className="w-6 h-6"/></button>
                <button onClick={hangupCall} aria-label="Ophangen" className="w-14 h-14 rounded-full grid place-items-center bg-red-600"><PhoneOff className="w-6 h-6"/></button>
              </div>
              <p className="text-center text-xs text-white/60 mt-4">{activeCall.status==="accepted" ? "Je bent verbonden met een echt account in deze app." : "De andere kant krijgt nu een inkomende oproep in dezelfde app."}</p>
            </div>
          </div>
        </div>
      )}

      {showNewChannel && (
        <div className="fixed inset-0 overflow-y-auto bg-black/50 z-50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center p-4"><div className="bg-white w-full max-w-[460px] rounded-2xl shadow-2xl pop-in">
            <div className="flex items-center justify-between px-5 py-4 border-b"><h3 className="font-semibold text-lg flex items-center gap-2"><Megaphone className="w-5 h-5 text-[#1E88E5]"/> Nieuw kanaal</h3><button onClick={()=>setShowNewChannel(false)} aria-label="Sluiten"><X className="w-5 h-5"/></button></div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-[#5F7A96]">Jij wordt beheerder. Alleen jij plaatst berichten en foto’s. Volgers reageren met emoji.</p>
              <div><label className="text-sm font-medium block mb-1.5" htmlFor="chName">Naam van het kanaal</label><input id="chName" value={chName} onChange={e=>setChName(e.target.value)} placeholder="Bijv. Voetbal" className="w-full border border-[#BBDEFB] rounded-xl px-3 py-2.5 outline-none focus:border-[#1E88E5]"/></div>
              <div><label className="text-sm font-medium block mb-1.5" htmlFor="chDesc">Beschrijving</label><textarea id="chDesc" value={chDesc} onChange={e=>setChDesc(e.target.value)} placeholder="Waar gaat dit kanaal over?" rows={2} className="w-full border border-[#BBDEFB] rounded-xl px-3 py-2.5 outline-none focus:border-[#1E88E5] resize-none"/></div>
              <div><p className="text-sm font-medium mb-1.5">Kies een icoon</p><div className="flex flex-wrap gap-1.5">{CHANNEL_EMOJIS.map(e=>(<button key={e} onClick={()=>setChEmoji(e)} aria-label={`Icoon ${e}`} className={`w-10 h-10 text-[20px] rounded-full grid place-items-center border-2 ${chEmoji===e?"border-[#1565C0] bg-[#E3F2FD]":"border-transparent hover:bg-[#E3F2FD]"}`}>{e}</button>))}</div></div>
              <div><p className="text-sm font-medium mb-1.5">Kies een kleur</p><div className="flex flex-wrap gap-2">{AVATAR_COLORS.map(c=>(<button key={c} onClick={()=>setChColor(c)} aria-label={`Kleur ${c}`} className={`w-8 h-8 rounded-full border-2 ${chColor===c?"border-black scale-110":"border-white shadow"}`} style={{background:c}}/>))}</div></div>
              <div><p className="text-sm font-medium mb-1.5">Zichtbaarheid</p><div className="flex gap-2"><button onClick={()=>setChVisibility("openbaar")} className={`flex-1 py-2.5 rounded-xl border text-sm font-medium ${chVisibility==="openbaar"?"bg-[#E3F2FD] border-[#1E88E5] text-[#1565C0]":"border-[#BBDEFB]"}`}><Globe className="w-4 h-4 inline mr-1"/>Openbaar</button><button onClick={()=>setChVisibility("privé")} className={`flex-1 py-2.5 rounded-xl border text-sm font-medium ${chVisibility==="privé"?"bg-[#E3F2FD] border-[#1E88E5] text-[#1565C0]":"border-[#BBDEFB]"}`}><Lock className="w-4 h-4 inline mr-1"/>Privé</button></div><p className="text-[12px] text-[#5F7A96] mt-1">Openbaar of privé — beide staan in de kanalenlijst van de app.</p></div>
              <div className="flex items-center gap-3 bg-[#E3F2FD] rounded-xl px-3 py-2.5"><span className="w-11 h-11 rounded-full grid place-items-center text-[22px] text-white shrink-0" style={{background:chColor}}>{chEmoji}</span><div className="min-w-0"><p className="font-semibold [overflow-wrap:anywhere]">{chName.trim()||"Naam van je kanaal"}</p><p className="text-xs text-[#5F7A96] [overflow-wrap:anywhere]">{chDesc.trim()||"Beschrijving van je kanaal"}</p></div></div>
              {chError && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{chError}</p>}
              <div className="flex gap-2"><button onClick={()=>setShowNewChannel(false)} className="flex-1 border py-2.5 rounded-full text-sm">Annuleren</button><button disabled={!chName.trim()||chBusy} onClick={()=>handleCreateChannel()} className="flex-1 bg-[#1E88E5] disabled:opacity-50 text-white py-2.5 rounded-full text-sm font-medium">{chBusy?"Maken…":"Kanaal maken"}</button></div>
            </div>
          </div></div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 overflow-y-auto bg-black/50 z-50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center p-4"><div className="bg-white w-full max-w-[420px] rounded-2xl shadow-2xl pop-in">
            <div className="flex items-center justify-between px-5 py-4 border-b"><h3 className="font-semibold text-lg flex items-center gap-2"><UserPlus className="w-5 h-5 text-[#1E88E5]"/> Voeg toe via nummer</h3><button onClick={()=>setShowAdd(false)} aria-label="Sluiten"><X className="w-5 h-5"/></button></div>
            <div className="p-5 space-y-4">
              <p className="text-sm text-[#5F7A96]">Typ het ChatBird-nummer van de ander, bijvoorbeeld <strong className="text-[#1565C0]">CB-482913</strong>. Alleen echte accounts die in de app zijn gemaakt, kunnen worden toegevoegd.</p>
              <div><label className="text-sm font-medium block mb-1.5" htmlFor="addNumber">ChatBird-nummer</label><input id="addNumber" value={addNumber} onChange={e=>setAddNumber(e.target.value.toUpperCase())} onKeyDown={e=>{if(e.key==="Enter") handleAddContact();}} placeholder="CB-482913" autoFocus className="w-full border border-[#BBDEFB] rounded-xl px-3 py-2.5 outline-none focus:border-[#1E88E5] tracking-widest font-bold text-[#1565C0] uppercase"/></div>
              {addError && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">{addError}</p>}
              <div className="flex gap-2"><button onClick={()=>setShowAdd(false)} className="flex-1 border py-2.5 rounded-full text-sm">Annuleren</button><button disabled={!addNumber.trim()||addBusy} onClick={handleAddContact} className="flex-1 bg-[#1E88E5] disabled:opacity-50 text-white py-2.5 rounded-full text-sm font-medium">{addBusy?"Zoeken…":"Toevoegen"}</button></div>
              <p className="text-[12px] text-[#5F7A96]">Jouw eigen nummer is <strong className="text-[#1565C0]">{me.number}</strong> — deel het met vrienden.</p>
            </div>
          </div></div>
        </div>
      )}

      {showProfile && (
        <div className="fixed inset-0 overflow-y-auto bg-black/50 z-50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center p-4"><div className="bg-white w-full max-w-[420px] rounded-2xl shadow-2xl pop-in overflow-hidden">
            <div className="bg-[#1565C0] text-white p-5 text-center"><div className="w-16 h-16 mx-auto rounded-full grid place-items-center text-[32px] text-white bg-white/20">{me.emoji}</div><h3 className="font-bold text-lg mt-3 [overflow-wrap:anywhere]">{me.name}</h3><p className="text-white/85 text-sm">● Online</p></div>
            <div className="p-5 space-y-3">
              <div className="bg-[#E3F2FD] rounded-xl px-4 py-3 text-center"><p className="text-[11px] tracking-widest text-[#1565C0] font-bold">JOUW NUMMER</p><p className="text-[28px] font-black text-[#1565C0] [overflow-wrap:anywhere]">{me.number}</p><p className="text-xs text-[#5F7A96]">Deel dit nummer met vrienden om te chatten en bellen.</p></div>
              <button onClick={()=>{setShowProfile(false); handleLogout();}} className="w-full border border-red-200 text-red-600 py-2.5 rounded-full text-sm font-medium">Uitloggen</button>
              <button onClick={()=>setShowProfile(false)} className="w-full bg-[#1E88E5] text-white py-2.5 rounded-full text-sm font-medium">Sluiten</button>
            </div>
          </div></div>
        </div>
      )}

      {deleteConfirm && (
        <div className="fixed inset-0 overflow-y-auto bg-black/50 z-50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center p-4"><div className="bg-white w-full max-w-[400px] rounded-2xl shadow-2xl pop-in p-5">
            <h3 className="font-semibold text-lg">Bericht verwijderen?</h3><p className="text-sm text-[#5F7A96] mt-2 [overflow-wrap:anywhere]">“{deleteConfirm.text}”</p>
            <div className="flex gap-2 mt-5"><button onClick={()=>setDeleteConfirm(null)} className="flex-1 border py-2.5 rounded-full text-sm">Behouden</button><button onClick={confirmDeleteMessage} className="flex-1 bg-red-600 text-white py-2.5 rounded-full text-sm font-medium flex items-center justify-center gap-1"><Trash2 className="w-4 h-4"/> Verwijderen</button></div>
          </div></div>
        </div>
      )}

      {deleteChatConfirm && (
        <div className="fixed inset-0 overflow-y-auto bg-black/50 z-50 pt-[max(1rem,var(--safe-area-inset-top))] pb-6">
          <div className="min-h-full flex items-center justify-center p-4"><div className="bg-white w-full max-w-[400px] rounded-2xl shadow-2xl pop-in p-5">
            <h3 className="font-semibold text-lg">Chat verwijderen?</h3><p className="text-sm text-[#5F7A96] mt-2">De chat en alle berichten worden verwijderd.</p>
            <div className="flex gap-2 mt-5"><button onClick={()=>setDeleteChatConfirm(null)} className="flex-1 border py-2.5 rounded-full text-sm">Behouden</button><button onClick={confirmDeleteChat} className="flex-1 bg-red-600 text-white py-2.5 rounded-full text-sm font-medium">Verwijderen</button></div>
          </div></div>
        </div>
      )}
    </div>
  );
}

export default function App(){
  return (
    <div data-safe-area-inset-root style={{boxSizing:"border-box",paddingTop:"var(--safe-area-inset-top)"}} className="h-[100dvh] w-full bg-[#BBDEFB] overflow-x-clip flex flex-col">
      <Inner />
    </div>
  );
}
