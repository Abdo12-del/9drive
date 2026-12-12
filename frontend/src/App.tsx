import { useEffect, useState } from 'react'
import { Bell, ChevronLeft, Crown, Gamepad2, ListChecks, Play, Search, Settings, Sparkles, Star, Trophy, UserPlus, Users, X } from 'lucide-react'
import './game.css'

type InstallPromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }> }
type Game = { title: string; subtitle: string; art: string; color: string; players: string; group: string; tag?: string }
const talkDecks: Record<string, string[]> = {
  'خفيفة': ['وش أكلة تقدر تاكلها أسبوع كامل وما تملّ؟', 'لو عندك يوم كامل فاضي بكرة، كيف بتقضيه؟', 'وش عادة صغيرة تحسّن يومك على طول؟', 'لو فتحتوا مشروع سوا، وش تتوقعون يكون؟'],
  'ذكريات': ['وش موقف من طفولتك للحين يضحكك كل ما تذكرته؟', 'مين شخص علّمك شيئاً ما نسيته إلى اليوم؟', 'وش مكان تتمنى تزوره مرة ثانية؟ وليه؟', 'وش مجاملة سمعتها وما زالت عالقة ببالك؟'],
  'خيال': ['لو حياتك مسلسل، وش بيكون اسمه؟', 'لو تقدر تتقن مهارة جديدة في ليلة، وش تختار؟', 'لو سافرتوا كلّكم بكرة، وين بتكون وجهتكم؟', 'لو عندك ساعة إضافية كل يوم، وش تسوي فيها؟'],
}
const games: Game[] = [
  { title: 'كَلِمَة السر', subtitle: 'خمّن الكلمة قبل انتهاء الوقت', art: '/art/laib-key-art.jpg', color: 'violet', players: '3–8 لاعبين', group: 'كلمات', tag: 'الأكثر لعباً' },
  { title: 'من يعرف أكثر؟', subtitle: 'تحدّي معلومات بين فريقين', art: '/art/quiz-character.jpg', color: 'blue', players: '2–10 لاعبين', group: 'معلومات' },
  { title: 'كلك؟', subtitle: 'اخدعهم بإجابة… واكشف الحقيقة!', art: '/art/bluff-character.jpg', color: 'pink', players: '3–8 لاعبين', group: 'خداع', tag: 'جديد' },
  { title: 'برا السالفة', subtitle: 'اكتشف اللاعب الذي لا يعرف الكلمة', art: '/art/spy-character.jpg', color: 'green', players: '4–10 لاعبين', group: 'خداع' },
  { title: 'تحدي الـ100', subtitle: 'خمن ترتيب الإجابة في القائمة', art: '/art/challenge100-icon.jpg', color: 'orange', players: '2–8 لاعبين', group: 'معلومات' },
  { title: 'ولا كلمة', subtitle: 'مثّلها… وخلي فريقك يعرفها', art: '/art/charades-character.jpg', color: 'cyan', players: '4–12 لاعبين', group: 'ضحك' },
  { title: 'سالفة؟', subtitle: 'سؤال واحد… وسوالف ما تخلص', art: '/art/salfa-icon.jpg', color: 'violet', players: '2–10 لاعبين', group: 'سوالف', tag: 'جلسة هادئة' },
  { title: 'لمّحها', subtitle: 'فريقك يخمّن الكلمة من تلميحاتك', art: '/art/lam7ha-icon.jpg', color: 'cyan', players: '3–7 لاعبين', group: 'كلمات', tag: 'تعاونية' },
  { title: 'بين بين', subtitle: 'هل يقرأ أصحابك فكرتك؟', art: '/art/bain-bain-icon.jpg', color: 'orange', players: '2–10 لاعبين', group: 'تحدي', tag: 'تحدي جماعي' },
]
const categories = ['الكل', 'كلمات', 'معلومات', 'خداع', 'ضحك', 'سوالف', 'تحدي']
const clueWords = ['مظلّة', 'شاورما', 'منطاد', 'متحف', 'بوصلة', 'بطريق', 'مجرة', 'منبّه']
const characterOptions = [
  { name: 'الفتى الغامض', src: '/art/laib-wizard-hero.webp', trait: 'ذكيّ ومتمرّد ويحب الأسرار' },
  { name: 'أرنب القمر', src: '/art/character-moon-rabbit.jpg', trait: 'نصف نائم ويحمل هلالاً' },
  { name: 'كتلة المدار', src: '/art/character-orbit-blob.jpg', trait: 'يطفو ولا يعرف لماذا' },
  { name: 'نجمة مشاغبة', src: '/art/character-star-weirdo.jpg', trait: 'تتوّج نفسها بنفسها' },
  { name: 'فضائي متعدد العيون', src: '/art/laib-alien-avatar.webp', trait: 'لا يعرف أي عين تنظر إليك' },
]
const normaliseArabic = (text: string) => text.trim().toLowerCase().replace(/[\u064B-\u065F\u0670]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/\s/g, '')
const spectrums = [{ left: 'صامت', right: 'ثرثار', clue: 'شخصية في اجتماع' }, { left: 'بارد', right: 'حار', clue: 'مشروب في يوم صيفي' }, { left: 'سهل', right: 'مستحيل', clue: 'مهمّة في لعبة فيديو' }, { left: 'قديم', right: 'مستقبلي', clue: 'تصميم سيارة' }]
function App() {
  const [tab, setTab] = useState('الرئيسية')
  const [category, setCategory] = useState('الكل')
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [modePicker, setModePicker] = useState(false)
  const [modePickerClosing, setModePickerClosing] = useState(false)
  const [gamePicker, setGamePicker] = useState(false)
  const [playStyle, setPlayStyle] = useState<'phone' | 'diwaniya'>('phone')
  const [conversationOpen, setConversationOpen] = useState(false)
  const [talkCategory, setTalkCategory] = useState('خفيفة')
  const [promptIndex, setPromptIndex] = useState(0)
  const [partyMode, setPartyMode] = useState<'hint' | 'spectrum' | ''>('')
  const [secretWordIndex, setSecretWordIndex] = useState(0)
  const [clueInput, setClueInput] = useState('')
  const [clues, setClues] = useState<string[]>([])
  const [clueGuess, setClueGuess] = useState('')
  const [clueResult, setClueResult] = useState('')
  const [spectrumPhase, setSpectrumPhase] = useState<'host' | 'guess' | 'result'>('host')
  const [spectrumIndex, setSpectrumIndex] = useState(0)
  const [spectrumTarget, setSpectrumTarget] = useState(50)
  const [spectrumValue, setSpectrumValue] = useState(50)
  const [spectrumResult, setSpectrumResult] = useState('')
  const [toast, setToast] = useState('')
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null)
  const [showInstall, setShowInstall] = useState(false)
  const [showInstallHelp, setShowInstallHelp] = useState(false)
  const [rulesGame, setRulesGame] = useState('')
  useEffect(() => {
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true
    if (isStandalone || window.localStorage.getItem('laib:pwa-install-dismissed') === '1') return
    const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
    const onBeforeInstall = (event: Event) => {
      event.preventDefault()
      setInstallPrompt(event as InstallPromptEvent)
      setShowInstall(true)
    }
    const onInstalled = () => { setShowInstall(false); setInstallPrompt(null) }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    window.addEventListener('appinstalled', onInstalled)
    if (isIOS) setShowInstall(true)
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall)
      window.removeEventListener('appinstalled', onInstalled)
    }
  }, [])
  useEffect(() => {
    if (!modePicker) return
    const main = document.querySelector<HTMLElement>('.main-area')
    const previousOverflow = main?.style.overflowY ?? ''
    const onEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') closeModePicker() }
    if (main) main.style.overflowY = 'hidden'
    window.addEventListener('keydown', onEscape)
    return () => {
      if (main) main.style.overflowY = previousOverflow
      window.removeEventListener('keydown', onEscape)
    }
  }, [modePicker])
  const closeModePicker = () => {
    if (modePickerClosing) return
    setModePickerClosing(true)
    window.setTimeout(() => { setModePicker(false); setModePickerClosing(false) }, 300)
  }
  const installLaib = async () => {
    if (!installPrompt) { setShowInstallHelp(true); return }
    await installPrompt.prompt()
    await installPrompt.userChoice
    setInstallPrompt(null)
    setShowInstall(false)
  }
  const dismissInstall = () => {
    window.localStorage.setItem('laib:pwa-install-dismissed', '1')
    setShowInstall(false)
    setShowInstallHelp(false)
  }
  const [characterPicker, setCharacterPicker] = useState(false)
  const [selectedCharacter, setSelectedCharacter] = useState(() => Number(window.localStorage.getItem('laib:character') || 0))
  const filtered = games.filter(g => (category === 'الكل' || g.group === category) && (g.title.includes(search) || g.subtitle.includes(search)))
  const notify = (text: string) => { setToast(text); window.setTimeout(() => setToast(''), 2300) }
  const launchGame = (title: string) => {
    if (title === 'سالفة؟') { setConversationOpen(true); return }
    if (title === 'لمّحها') { setPartyMode('hint'); setClues([]); setClueInput(''); setClueGuess(''); setClueResult(''); return }
    if (title === 'بين بين') { setPartyMode('spectrum'); setSpectrumPhase('host'); setSpectrumValue(50); setSpectrumTarget(18 + Math.floor(Math.random() * 64)); setSpectrumResult(''); return }
    setModal(true)
  }
  const startGame = (title: string) => {
    setGamePicker(false)
    setModePicker(false)
    setRulesGame(title)
  }
  return <div className={`arcade ${tab === 'الرئيسية' ? 'home-active' : ''}`} dir="rtl">
    <aside className="side-nav">
      <div className="brand"><span className="brand-mark"><img src="/art/game-token.jpg" alt="رمز لَعِب"/></span><span>لَعِب<span className="brand-dot">.</span></span></div>
      <button className="create-room" onClick={() => setModal(true)}><span>＋</span> أنشئ غرفة</button>
      <div className="nav-label">القائمة</div>
      {['الرئيسية', 'الألعاب', 'بطولاتي', 'الترتيب'].map((item, i) => <button key={item} className={`nav-item ${tab === item ? 'selected' : ''}`} onClick={() => setTab(item)}>{[<Gamepad2/>, <Sparkles/>, <Trophy/>, <Crown/>][i]}{item}{item === 'بطولاتي' && <span className="nav-count">2</span>}</button>)}
      <div className="nav-label nav-label-lower">مساحتك</div>
      <button className="nav-item" onClick={() => notify('قائمة الأصدقاء قادمة قريباً')}><Users/> الأصدقاء</button>
      <button className="nav-item" onClick={() => notify('الإعدادات قادمة قريباً')}><Settings/> الإعدادات</button>
      <div className="sidebar-bottom"><div className="side-promo"><div className="promo-spark">✦</div><b>جمّع أصحابك!</b><p>اللعب أحلى لما تكونون سوا.</p><button onClick={() => setModal(true)}>ادعُ أصدقاءك <ChevronLeft size={15}/></button></div><div className="profile"><button className="avatar-choice" aria-label="اختيار شخصية اللاعب" onClick={()=>setCharacterPicker(true)}><img src={characterOptions[selectedCharacter]?.src ?? characterOptions[0].src} alt={characterOptions[selectedCharacter]?.name ?? characterOptions[0].name}/></button><div><b>سامي اللاعب</b><small>{characterOptions[selectedCharacter]?.name ?? characterOptions[0].name} <span>✦</span></small></div><button aria-label="تغيير الشخصية" onClick={()=>setCharacterPicker(true)}>···</button></div></div>
    </aside>
    <main className="main-area">
      <header className="topbar app-topbar"><button className="menu-square" aria-label="الإعدادات" onClick={()=>notify('الإعدادات قادمة قريباً')}><Settings size={22}/></button><div className="app-wordmark">لَعِب<span>!</span></div><div className="topbar-actions"><button className="header-bell" aria-label="التنبيهات" onClick={()=>notify('ما عندك إشعارات جديدة')}><Bell size={21}/></button><button className="coin-chip" onClick={()=>notify('رصيدك: 240 نجمة')}>✦ <b>240</b></button></div></header>
      <div className="content-wrap">
        {tab==='الرئيسية' && <div className="home-dashboard"><section className="greeting-card"><picture className="hero-picture"><source media="(max-width: 700px)" srcSet="/art/laib-wizard-cutout.webp"/><img className="hero-scene" src="/art/laib-wizard-hero.webp" alt="فتى غامض من عالم لَعِب"/></picture><div className="greeting-copy"><span className="hero-wordmark">لَعِب</span><h1>هلا سامي!</h1><p>معاً نلعب... ونستمتع!</p></div><span className="hero-doodle hero-doodle-one">✳</span><span className="hero-doodle hero-doodle-two">؟</span></section><section className="stats-row"><article className="stat-card"><span className="stat-icon streak"><Sparkles size={18}/></span><div><small>سلسلة اللعب</small><b>4 أيام</b></div></article><article className="stat-card"><span className="stat-icon friends"><Users size={18}/></span><div><small>لعبت مع</small><b>12 صديق</b></div></article></section><section className="continue-card"><div className="continue-head"><span className="section-kicker">كمّلوا المتعة</span><span className="last-played">آخر لعبة</span></div><div className="continue-game"><img src="/art/salfa-icon.jpg" alt=""/><div><b>سالفة؟</b><small>أسئلة تفتح سوالف ما تخلص</small></div><button aria-label="ابدأ لعبة سالفة" onClick={()=>startGame('سالفة؟')}><ChevronLeft size={18}/></button></div><div className="continue-progress"><span/><span>جاهز لجولة جديدة</span></div></section><section className="friend-strip"><div><b>أصدقاؤك في اللعب</b><small>٣ لاعبين ينتظرونك</small></div><div className="friend-faces">{characterOptions.slice(1,4).map(character=><img key={character.name} src={character.src} alt={character.name}/>)}</div><button onClick={()=>notify('قائمة الأصدقاء قادمة قريباً')}>+٢</button></section><section className="home-actions"><button className="new-game-btn" onClick={()=>setModePicker(true)}><Play size={19} fill="currentColor"/> لعبة جديدة</button><button className="join-room-btn" onClick={()=>setModal(true)}><UserPlus size={19}/> انضم برمز</button></section><section className="featured-section"><div className="featured-heading"><div><span className="section-kicker">اختيارات اللمة</span><h2>ألعاب مقترحة</h2></div><button onClick={()=>setTab('الألعاب')}>عرض الكل <ChevronLeft size={16}/></button></div><div className="featured-games">{games.slice(0,3).map((game,index)=><button className="featured-game" key={game.title} onClick={()=>startGame(game.title)}><span className={`featured-icon ${game.color}`} aria-hidden="true"><img src={game.art} alt=""/></span><span className="featured-text"><b>{game.title}</b><small>{index===0?'خمنوا الكلمة':index===1?'تحدي معلومات سريع':'اخدعهم بإجابة'}</small></span><ChevronLeft size={17}/></button>)}</div></section></div>}
        {tab==='الألعاب' && <section className="games-section catalog-screen" id="games"><div className="catalog-banner"><img src="/art/ui-game-world.jpg" alt=""/><span>ألعاب من عالمٍ لا يشبه غيره</span></div><div className="section-heading"><div><div className="section-kicker">مكتبة الألعاب</div><h2>اختاروا <span>لعبتكم</span></h2></div><button className="view-all" onClick={() => setCategory('الكل')}>الكل <ChevronLeft size={17}/></button></div><div className="game-tools"><div className="filters">{categories.map(c=><button key={c} onClick={()=>setCategory(c)} className={category===c?'filter-active':''}>{c}</button>)}</div><label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="ابحث عن لعبة..."/></label></div><div className="game-grid">{filtered.map((game, i)=><article className={`game-card ${game.color}`} key={game.title} style={{animationDelay:`${i*70}ms`}}><div className="game-card-top"><span className="game-illustration"><img src={game.art} alt=""/></span>{game.tag && <span className="game-tag">{game.tag}</span>}<button className="fav-btn" onClick={e=>{e.currentTarget.classList.toggle('is-fav');notify('تم تحديث المفضلة')}} aria-label="أضف للمفضلة"><Star size={17}/></button></div><div className="game-info"><h3>{game.title}</h3><p>{game.subtitle}</p><div className="game-footer"><span><Users size={14}/>{game.players}</span><button onClick={()=>startGame(game.title)}>العب الآن <ChevronLeft size={15}/></button></div></div></article>)}</div>{filtered.length===0 && <div className="empty-state">ما لقينا لعبة بهذا الاسم، جرّب كلمة ثانية 🔎</div>}</section>}



      </div>
    </main>
    {modePicker && <div className={`modal-backdrop game-overlay mode-overlay ${modePickerClosing?'is-closing':''}`} onClick={closeModePicker}><section className="mode-picker" role="dialog" aria-modal="true" aria-labelledby="mode-title" onClick={e=>e.stopPropagation()}><button className="close-modal" aria-label="إغلاق" onClick={closeModePicker}><X/></button><h2 id="mode-title">كيف تلعبون؟</h2><div className="mode-cards"><button className={`mode-card mode-phone ${playStyle==='phone'?'is-selected':''}`} aria-pressed={playStyle==='phone'} onClick={()=>{setPlayStyle('phone');setModePicker(false);setGamePicker(true)}}><img className="mode-art" src="/art/mode-phone.webp" alt=""/><b>كل واحد بجواله</b><small>غرفة أونلاين مع أصدقائك</small></button><button className={`mode-card mode-diwaniya ${playStyle==='diwaniya'?'is-selected':''}`} aria-pressed={playStyle==='diwaniya'} onClick={()=>{setPlayStyle('diwaniya');setModePicker(false);setGamePicker(true)}}><img className="mode-art" src="/art/mode-diwan.webp" alt=""/><b>ديوانية</b><small>اربط التلفاز، والكل يلعب من جواله.</small></button></div></section></div>}
    {gamePicker && <div className="modal-backdrop game-overlay" onClick={()=>setGamePicker(false)}><section className="game-picker" role="dialog" aria-modal="true" aria-labelledby="game-picker-title" onClick={e=>e.stopPropagation()}><div className="ribbon-title"><span>اختار لعبتك</span></div><button className="close-modal" aria-label="إغلاق" onClick={()=>setGamePicker(false)}><X/></button><div className="picker-subtitle">{playStyle==='diwaniya'?'وضع الديوانية · شاشة مشتركة':'وضع اللعب الجماعي · جوالك مع أصحابك'}</div><div className="picker-list">{games.map(game=><button className={`picker-game ${game.color}`} key={game.title} onClick={()=>startGame(game.title)}><span className="picker-art"><img src={game.art} alt=""/></span><div><b>{game.title}</b><small>{game.subtitle}</small></div><ChevronLeft size={17}/></button>)}</div></section></div>}
    {characterPicker && <div className="modal-backdrop" onClick={()=>setCharacterPicker(false)}><section className="character-picker" role="dialog" aria-modal="true" aria-labelledby="character-title" onClick={e=>e.stopPropagation()}><button className="close-modal" aria-label="إغلاق" onClick={()=>setCharacterPicker(false)}><X/></button><span className="section-kicker">اختر غرابتك</span><h2 id="character-title">شخصية اللاعب</h2><p>كل واحد في اللمة يختار شكله… لا تسأل عن السبب.</p><div className="character-options">{characterOptions.map((character,index)=><button key={character.name} className={`character-option ${selectedCharacter===index?'chosen':''}`} onClick={()=>{setSelectedCharacter(index);window.localStorage.setItem('laib:character',String(index));setCharacterPicker(false);notify(`اخترت ${character.name} ✦`)}}><span className="character-art"><img src={character.src} alt=""/></span><b>{character.name}</b><small>{character.trait}</small>{selectedCharacter===index&&<i>شخصيتك</i>}</button>)}</div></section></div>}
    {rulesGame && <div className="modal-backdrop" onClick={()=>setRulesGame('')}><section className="rules-modal" role="dialog" aria-modal="true" aria-labelledby="rules-title" onClick={e=>e.stopPropagation()}><button className="close-modal" aria-label="إغلاق" onClick={()=>setRulesGame('')}><X/></button><div className="rules-art"><img src={games.find(game=>game.title===rulesGame)?.art ?? '/art/laib-key-art.jpg'} alt=""/></div><span className="section-kicker">قبل ما تبدأون</span><h2 id="rules-title">{rulesGame}</h2><p>{games.find(game=>game.title===rulesGame)?.subtitle}</p><div className="rules-summary"><b>طريقة الجولة</b><span>{rulesGame==='سالفة؟'?'اسحبوا سؤالاً، واختاروا من يبدأ بالإجابة.':rulesGame==='لمّحها'?'أعطوا تلميحاً من كلمة واحدة؛ التلميحات المكررة تُستبعد ثم خمّنوا الكلمة.':rulesGame==='بين بين'?'شخص يعطي تلميحاً سرياً، والبقية يتفقون على مكانه بين طرفين.':`تناوبوا الأدوار، واتبعوا التحدي الظاهر على الشاشة في كل جولة.`}</span><small>{games.find(game=>game.title===rulesGame)?.players} · جولات قصيرة</small></div><button className="rules-start" onClick={()=>{const title=rulesGame;setRulesGame('');launchGame(title)}}>فهمت، نبدأ <ChevronLeft size={18}/></button></section></div>}
    {modal && <div className="modal-backdrop" onClick={()=>setModal(false)}><div className="room-modal" onClick={e=>e.stopPropagation()}><button className="close-modal" onClick={()=>setModal(false)}><X/></button><div className="modal-art"><img src="/art/ui-portal-room.jpg" alt=""/></div><div className="section-kicker">يلا نلعب!</div><h2>كيف تحب تبدأ؟</h2><p>ابدأ غرفة جديدة أو انضم لأصحابك برمز الغرفة.</p><button className="modal-create" onClick={()=>{setModal(false);notify('تم إنشاء غرفتك! شارك الرمز مع أصحابك')}}><span>＋</span><div><b>أنشئ غرفة جديدة</b><small>اختر لعبة وادعُ أصحابك</small></div><ChevronLeft/></button><div className="join-label">أو انضم لغرفة موجودة</div><div className="join-input"><input placeholder="أدخل رمز الغرفة" maxLength={6}/><button onClick={()=>{setModal(false);notify('تحقق من رمز الغرفة وحاول مجدداً')}}>انضم</button></div></div></div>}
    {conversationOpen && <div className="modal-backdrop" onClick={() => setConversationOpen(false)}><section className="conversation-modal" role="dialog" aria-modal="true" aria-labelledby="talk-title" onClick={e => e.stopPropagation()}><button className="close-modal" aria-label="إغلاق" onClick={() => setConversationOpen(false)}><X/></button><div className="talk-head"><img src="/art/salfa-icon.jpg" alt=""/><div><span className="section-kicker">لعبة حوارية · 2–10 لاعبين</span><h2 id="talk-title">سالفة؟</h2></div></div><p className="talk-intro">اختاروا مزاج الجلسة، اسحبوا سؤالاً، وخلو كل واحد يأخذ راحته بالإجابة. ما فيه نقاط—بس سوالف حلوة.</p><div className="talk-tabs">{Object.keys(talkDecks).map(deck => <button key={deck} className={talkCategory === deck ? 'talk-tab active' : 'talk-tab'} onClick={() => { setTalkCategory(deck); setPromptIndex(0) }}>{deck}</button>)}</div><div className="prompt-card"><span className="prompt-number">بطاقة {promptIndex + 1} / {talkDecks[talkCategory].length}</span><span className="prompt-spark">✦</span><p>{talkDecks[talkCategory][promptIndex]}</p><small>خذوا وقتكم… واللي ما وده يجاوب يقدر يتخطّى </small></div><div className="talk-actions"><button className="talk-next" onClick={() => setPromptIndex(i => (i + 1) % talkDecks[talkCategory].length)}><Sparkles size={17}/> سؤال ثاني <ChevronLeft size={17}/></button><button className="talk-pass" onClick={() => { setPromptIndex(i => (i + 1) % talkDecks[talkCategory].length); notify('ولا يهمك، نغيّر السؤال!') }}>تخطّ السؤال</button></div><div className="talk-note">فكرة اللعبة: اختاروا شخصاً يبدأ، وبعدها ينتقل الدور حول الجلسة.</div></section></div>}
    {partyMode === 'hint' && <div className="modal-backdrop" onClick={() => setPartyMode('')}><section className="conversation-modal party-modal" role="dialog" aria-modal="true" aria-labelledby="lam7ha-title" onClick={e => e.stopPropagation()}><button className="close-modal" aria-label="إغلاق" onClick={() => setPartyMode('')}><X/></button><div className="talk-head"><img src="/art/lam7ha-icon.jpg" alt=""/><div><span className="section-kicker">لعبة تعاونية · 3–7 لاعبين</span><h2 id="lam7ha-title">لمّحها</h2></div></div><p className="talk-intro">واحد يختار الكلمة، والبقية يعطونه تلميحات من كلمة واحدة. إذا تكرر تلميح اشطبوه، ثم شوفوا هل تقدرون تصيدونها!</p><div className="secret-word-card"><span>الكلمة السرية · مرّروها للمُلمّحين فقط</span><b>{clueWords[secretWordIndex]}</b><small>خلو المُخمّن يبعد نظره عن الشاشة</small></div><div className="clue-entry"><input value={clueInput} onChange={e=>setClueInput(e.target.value)} maxLength={20} placeholder="اكتب تلميحاً من كلمة واحدة"/><button onClick={()=>{if(clueInput.trim()){setClues(items=>[...items,clueInput.trim()]);setClueInput('')}}}>أضف التلميح</button></div>{clues.length>0 && <div className="clue-pills">{clues.map((clue,i)=><span className={clues.filter(item=>normaliseArabic(item)===normaliseArabic(clue)).length>1?'duplicate-clue':''} key={`${clue}-${i}`}>{clue}</span>)}</div>}<div className="guess-row"><input value={clueGuess} onChange={e=>setClueGuess(e.target.value)} placeholder="المخمّن: ما الكلمة؟"/><button onClick={()=>{setClueResult(normaliseArabic(clueGuess)===normaliseArabic(clueWords[secretWordIndex])?'صح! فريقكم لقّطها':`قريبة! الكلمة كانت: ${clueWords[secretWordIndex]}`)}}>اكشف الإجابة</button></div>{clueResult && <div className="game-result">{clueResult}</div>}<button className="talk-next next-word" onClick={()=>{setSecretWordIndex(i=>(i+1)%clueWords.length);setClues([]);setClueInput('');setClueGuess('');setClueResult('')}}><Sparkles size={17}/> كلمة جديدة</button></section></div>}
    {partyMode === 'spectrum' && <div className="modal-backdrop" onClick={() => setPartyMode('')}><section className="conversation-modal party-modal" role="dialog" aria-modal="true" aria-labelledby="spectrum-title" onClick={e => e.stopPropagation()}><button className="close-modal" aria-label="إغلاق" onClick={() => setPartyMode('')}><X/></button><div className="talk-head"><img src="/art/bain-bain-icon.jpg" alt=""/><div><span className="section-kicker">تحدّي قراءة الأفكار · 2–10 لاعبين</span><h2 id="spectrum-title">بين بين</h2></div></div><p className="talk-intro">المُلمّح يشوف مكان الهدف ويعطي تلميحاً، والبقية يتناقشون وين يقع على المقياس.</p><div className="spectrum-labels"><b>{spectrums[spectrumIndex].left}</b><span>↔</span><b>{spectrums[spectrumIndex].right}</b></div>{spectrumPhase==='host' && <div className="spectrum-host"><p>يا مُلمّح، شوف مكان الهدف سرّاً ثم أعطِ الفريق تلميحاً عن:</p><strong>{spectrums[spectrumIndex].clue}</strong>{spectrumTarget !== 50 && <div className="target-meter"><span>موقع الهدف السري</span><div><i style={{left:`${spectrumTarget}%`}}/></div></div>}<button className="talk-next" onClick={()=>setSpectrumPhase('guess')}>{spectrumTarget===50?'اكشف الهدف وابدأ الجولة':'مرّر الجهاز للفريق'} <ChevronLeft size={16}/></button></div>}{spectrumPhase==='guess' && <div className="spectrum-guess"><p>ناقشوا التلميح، ثم حرّكوا المؤشر لمكانه على المقياس.</p><div className="spectrum-track"><span className="spectrum-dot" style={{left:`${spectrumValue}%`}}/></div><input aria-label="تخمين موقع التلميح" type="range" min="0" max="100" value={spectrumValue} onChange={e=>setSpectrumValue(Number(e.target.value))}/><div className="spectrum-value">تخمينكم: {spectrumValue}%</div><button className="talk-next" onClick={()=>{setSpectrumResult(String(Math.max(0,5-Math.round(Math.abs(spectrumValue-spectrumTarget)/15))));setSpectrumPhase('result')}}>ثبّتوا التخمين <ChevronLeft size={16}/></button></div>}{spectrumPhase==='result' && <div className="spectrum-result"><div className="result-bullseye">✦</div><b>الهدف كان عند {spectrumTarget}%</b><p>تخمينكم {spectrumValue}% — حصلتم على</p><strong>{spectrumResult} نقاط</strong><button className="talk-next" onClick={()=>{setSpectrumIndex(i=>(i+1)%spectrums.length);setSpectrumTarget(18+Math.floor(Math.random()*64));setSpectrumValue(50);setSpectrumPhase('host')}}>جولة جديدة <Sparkles size={16}/></button></div>}<div className="talk-note">التلميح كلمة أو جملة قصيرة، والنقاش مفتوح للجميع.</div></section></div>}
    {showInstall && <aside className="pwa-install-banner" role="region" aria-label="تثبيت تطبيق لَعِب"><img src="/app-icon-192.png" alt=""/><div className="pwa-install-copy"><b>خلّ لَعِب قريب منك!</b><small>{showInstallHelp ? 'في سفاري اضغط مشاركة، ثم اختر «إضافة إلى الشاشة الرئيسية».' : 'ثبّت التطبيق والعب بسرعة من شاشتك الرئيسية.'}</small></div><button className="pwa-install-action" onClick={showInstallHelp ? dismissInstall : installLaib}>{showInstallHelp ? 'حسنًا' : 'ثبّت'}</button><button className="pwa-install-dismiss" aria-label="إخفاء دعوة التثبيت" onClick={dismissInstall}>×</button></aside>}
    {toast && <div className="toast"><Sparkles size={17}/>{toast}</div>}
    <nav className="mobile-nav app-bottom-nav"><button aria-label="الرئيسية" className={tab==='الرئيسية'?'nav-selected':''} onClick={()=>{setTab('الرئيسية');document.querySelector('.main-area')?.scrollTo({top:0,behavior:'smooth'})}}><Gamepad2/><small>الرئيسية</small></button><button aria-label="الألعاب" className={tab==='الألعاب'?'nav-selected':''} onClick={()=>setTab('الألعاب')}><ListChecks/><small>الألعاب</small></button><button className="nav-play" aria-label="لعبة جديدة" onClick={()=>setModePicker(true)}><Sparkles/><small>العب</small></button><button aria-label="التنبيهات" onClick={()=>notify('ما عندك إشعارات جديدة')}><Bell/><small>تنبيهات</small></button><button aria-label="اختيار شخصية اللاعب" onClick={()=>setCharacterPicker(true)}><img className="nav-character" src={characterOptions[selectedCharacter]?.src ?? characterOptions[0].src} alt=""/><small>شخصيتي</small></button></nav>
  </div>
}
export default App
