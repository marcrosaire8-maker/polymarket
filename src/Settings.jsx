import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { 
  LogOut, ShoppingBag, MessageCircle, Send, User, Sparkles, 
  ShoppingCart, Loader2, Phone, X, CreditCard, Package, 
  Sun, Moon, ChevronRight, Play, Clock, CheckCircle, XCircle
} from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion';

// --- THEME CONFIG ---
const THEME = {
  light: {
    bg: '#F5F5F7', // Apple Light Grey
    glass: 'rgba(255, 255, 255, 0.65)',
    card: 'rgba(255, 255, 255, 0.8)',
    text: '#1D1D1F',
    subText: '#86868B',
    primary: '#0071E3', // Apple Blue
    accent: '#2997FF',
    border: 'rgba(0, 0, 0, 0.05)',
    success: '#34C759',
    danger: '#FF3B30',
    warning: '#FF9500'
  },
  dark: {
    bg: '#000000',
    glass: 'rgba(28, 28, 30, 0.65)',
    card: 'rgba(44, 44, 46, 0.8)',
    text: '#F5F5F7',
    subText: '#86868B',
    primary: '#0A84FF',
    accent: '#5E5CE6',
    border: 'rgba(255, 255, 255, 0.1)',
    success: '#30D158',
    danger: '#FF453A',
    warning: '#FF9F0A'
  }
};

export default function ClientSpace() {
  const navigate = useNavigate();
  // --- STATES UI & DATA ---
  const [darkMode, setDarkMode] = useState(false);
  const [activeTab, setActiveTab] = useState('feed');
  const [loadingGlobal, setLoadingGlobal] = useState(true);
  const [loadingArticles, setLoadingArticles] = useState(false);
  
  // Data
  const [user, setUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [articles, setArticles] = useState([]);
  const [messages, setMessages] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  
  // Actions
  const [newMessage, setNewMessage] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [ordering, setOrdering] = useState(false);
  const chatEndRef = useRef(null);

  // Parallax Hooks (pour l'effet de profondeur en scrollant)
  const { scrollY } = useScroll();
  const yRange = useTransform(scrollY, [0, 300], [0, -100]);
  const opacityRange = useTransform(scrollY, [0, 300], [1, 0]);

  useEffect(() => {
    checkSession();
    const chatInterval = setInterval(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
                fetchMessages(session.user.id);
                if(activeTab === 'orders') fetchMyOrders(session.user.email);
            }
        });
    }, 4000);
    return () => clearInterval(chatInterval);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'chat') chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeTab]);

  // --- LOGIQUE METIER (Identique) ---
  const checkSession = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { navigate('/login'); } 
    else {
      setUser(session.user);
      fetchProfile(session.user.id);
      fetchArticles();
      fetchMessages(session.user.id);
      fetchMyOrders(session.user.email);
    }
    setLoadingGlobal(false);
  };

  const fetchProfile = async (userId) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    if (data) setUserProfile(data);
  };

  const fetchArticles = async () => {
    setLoadingArticles(true);
    setTimeout(async () => {
        const { data } = await supabase.from('articles').select('*').order('created_at', { ascending: false });
        if(data) setArticles(data);
        setLoadingArticles(false);
    }, 500);
  };

  const fetchMessages = async (userId) => {
    const { data } = await supabase
      .from('messages')
      .select('*, profiles!sender_id(email)')
      .or(`sender_id.eq.${userId},receiver_id.eq.${userId}`)
      .order('created_at', { ascending: true });
    if(data) setMessages(data);
  };

  const fetchMyOrders = async (email) => {
    const { data } = await supabase.from('commandes').select('*').eq('client_email', email).order('created_at', { ascending: false });
    if(data) setMyOrders(data);
  };

  const sendMessage = async (e) => {
    if(e) e.preventDefault();
    if(!newMessage.trim()) return;
    await supabase.from('messages').insert([{ sender_id: user.id, content: newMessage, receiver_id: null }]);
    setNewMessage('');
    fetchMessages(user.id);
  };

  const handlePlaceOrder = async () => {
    setOrdering(true);
    try {
        const { error } = await supabase.from('commandes').insert([{
            client_nom: userProfile?.prenom || user.email.split('@')[0],
            client_email: user.email,
            articles: selectedProduct.titre,
            total: selectedProduct.prix,
            statut: 'En cours'
        }]);
        if (error) throw error;
        await supabase.from('messages').insert([{
            sender_id: user.id,
            content: `✅ Nouvelle commande : ${selectedProduct.titre}.`
        }]);
        alert("Commande validée !");
        setSelectedProduct(null);
        setActiveTab('orders');
        fetchMyOrders(user.email);
    } catch (error) { alert("Erreur : " + error.message); } 
    finally { setOrdering(false); }
  };

  const handleCancelOrder = async (orderId) => {
    if(!confirm("Annuler cette commande ?")) return;
    try {
      await supabase.from('commandes').update({ statut: 'Annulé' }).eq('id', orderId);
      await supabase.from('messages').insert([{ sender_id: user.id, content: `⚠️ J'ai annulé ma commande n°${orderId}.` }]);
      fetchMyOrders(user.email);
    } catch (error) { alert(error.message); }
  };

  const handleLogout = async () => { await supabase.auth.signOut(); navigate('/login'); };

  // --- RENDU DESIGN ---
  const t = darkMode ? THEME.dark : THEME.light;
  
  if (loadingGlobal) return (
    <div style={{height:'100vh', display:'grid', placeItems:'center', background: t.bg, color: t.primary}}>
      <motion.div animate={{rotate:360}} transition={{repeat:Infinity, duration:1}}><Loader2 size={40}/></motion.div>
    </div>
  );

  return (
    <div style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "Outfit", sans-serif', background: t.bg, color: t.text, minHeight: '100vh', transition: 'background 0.5s ease', overflowX:'hidden' }}>
      
      {/* Background Animated Gradient (Apple Style) */}
      <div style={{position:'fixed', top:0, left:0, width:'100%', height:'100vh', zIndex:0, pointerEvents:'none', overflow:'hidden'}}>
        <motion.div 
          animate={{ scale: [1, 1.2, 1], rotate: [0, 90, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          style={{
            position:'absolute', top:'-20%', left:'-20%', width:'80vw', height:'80vw', borderRadius:'50%',
            background: darkMode ? 'radial-gradient(circle, rgba(10,132,255,0.15) 0%, rgba(0,0,0,0) 70%)' : 'radial-gradient(circle, rgba(0,113,227,0.15) 0%, rgba(255,255,255,0) 70%)',
            filter: 'blur(60px)'
          }} 
        />
        <motion.div 
          animate={{ scale: [1, 1.3, 1], x: [0, 100, 0] }}
          transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
          style={{
            position:'absolute', bottom:'-10%', right:'-10%', width:'60vw', height:'60vw', borderRadius:'50%',
            background: darkMode ? 'radial-gradient(circle, rgba(94,92,230,0.15) 0%, rgba(0,0,0,0) 70%)' : 'radial-gradient(circle, rgba(236,72,153,0.15) 0%, rgba(255,255,255,0) 70%)',
            filter: 'blur(80px)'
          }} 
        />
      </div>

      {/* Navbar Glassmorphism */}
      <motion.nav 
        initial={{y: -100}} animate={{y: 0}}
        style={{
          position:'fixed', top:0, left:0, right:0, zIndex:100,
          background: t.glass, backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)',
          borderBottom: `1px solid ${t.border}`, padding: '15px 30px',
          display:'flex', justifyContent:'space-between', alignItems:'center'
        }}
      >
        <div style={{display:'flex', alignItems:'center', gap:8, fontWeight:700, fontSize:18, letterSpacing:-0.5}}>
          <div style={{background: `linear-gradient(135deg, ${t.primary}, ${t.accent})`, borderRadius:8, padding:4, color:'white'}}>
            <Sparkles size={16} />
          </div>
          Store.
        </div>
        
        <div style={{display:'flex', gap:20, alignItems:'center'}}>
          
          {/* BOUTON DARK/LIGHT MODE */}
          <motion.button whileTap={{scale:0.9}} onClick={() => setDarkMode(!darkMode)} style={{background:'transparent', border:'none', cursor:'pointer', color: t.text}}>
             {darkMode ? <Sun size={20} /> : <Moon size={20} />}
          </motion.button>

          {/* BOUTON DÉCONNEXION (Visible PC/Tablette) */}
          <motion.button 
             onClick={handleLogout} // <-- Déclenche la déconnexion
             whileHover={{ scale: 1.1 }}
             whileTap={{ scale: 0.9 }}
             style={{
               background:'transparent', border:'none', cursor:'pointer', 
               color: t.danger, 
               display: window.innerWidth < 768 ? 'none' : 'block' // Cacher sur mobile
             }}
          >
             <LogOut size={24} />
          </motion.button>
          
          {/* BOUTON PROFIL/SETTINGS (Lien vers la gestion de profil) */}
          <motion.div 
             onClick={() => navigate('/settings')} // <-- LIEN VERS SETTINGS.JSX
             whileHover={{ scale: 1.1 }}
             whileTap={{ scale: 0.9 }}
             style={{
               width:32, height:32, borderRadius:'50%', background: t.border, 
               overflow:'hidden', cursor:'pointer', position:'relative', 
               transition: 'transform 0.2s ease'
             }}
          >
             {userProfile?.avatar_url ? 
               <img src={userProfile.avatar_url} style={{width:'100%', height:'100%', objectFit:'cover'}}/> : 
               <div style={{width:'100%', height:'100%', display:'grid', placeItems:'center'}}>
                 <User size={16} color={t.subText}/>
               </div>
             }
          </motion.div>
        </div>
      </motion.nav>

      {/* Main Content */}
      <div style={{position:'relative', zIndex:10, paddingTop:100, paddingBottom:120, maxWidth:1200, margin:'0 auto', paddingLeft:20, paddingRight:20}}>
        
        {/* Dynamic Header Parallax */}
        <motion.div style={{ marginBottom: 40, opacity: opacityRange, y: yRange }}>
           <h1 style={{fontSize:'clamp(2.5rem, 5vw, 4rem)', fontWeight:800, margin:0, letterSpacing:-1.5, background: `linear-gradient(to right, ${t.text}, ${t.subText})`, WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent'}}>
             Bonjour, {userProfile?.prenom || user?.email?.split('@')[0]}.
           </h1>
           <p style={{fontSize:'1.2rem', color: t.subText, marginTop:10}}>
             {activeTab === 'feed' ? 'Découvrez nos dernières collections.' : activeTab === 'orders' ? 'Suivi de vos achats.' : 'Besoin d\'aide ?'}
           </p>
        </motion.div>

        {/* Tab Switcher iOS Style */}
        <div style={{background: t.card, padding:5, borderRadius:50, display:'inline-flex', marginBottom:40, backdropFilter:'blur(20px)', border:`1px solid ${t.border}`, flexWrap:'wrap'}}>
           {[{id:'feed', l:'Catalogue'}, {id:'orders', l:'Commandes'}, {id:'chat', l:'Support'}].map(tab => (
             <motion.button
               key={tab.id}
               onClick={() => setActiveTab(tab.id)}
               style={{
                 padding:'10px 25px', borderRadius:40, border:'none', fontSize:14, fontWeight:600, cursor:'pointer', position:'relative',
                 background: 'transparent', color: activeTab === tab.id ? (darkMode ? '#fff' : '#000') : t.subText, zIndex:1, flex:1
               }}
             >
               {activeTab === tab.id && (
                 <motion.div layoutId="tab-bg" style={{position:'absolute', inset:0, background: darkMode ? t.primary : '#fff', borderRadius:40, zIndex:-1, boxShadow:'0 2px 10px rgba(0,0,0,0.1)'}} transition={{type:'spring', stiffness:500, damping:30}} />
               )}
               {tab.l}
             </motion.button>
           ))}
        </div>

        <AnimatePresence mode="wait">
          
          {/* --- CATALOGUE --- */}
          {activeTab === 'feed' && (
            <motion.div 
              key="feed" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}}
              style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px, 1fr))', gap:30}}
            >
              {loadingArticles ? <Loader2 className="animate-spin"/> : articles.map((item, i) => (
                <motion.div 
                  key={item.id}
                  initial={{opacity:0, y:30}} animate={{opacity:1, y:0}} transition={{delay: i * 0.1}}
                  whileHover={{y:-10, scale:1.02}}
                  onClick={() => setSelectedProduct(item)}
                  style={{
                    background: t.card, borderRadius:30, overflow:'hidden', cursor:'pointer',
                    boxShadow: darkMode ? '0 10px 30px rgba(0,0,0,0.3)' : '0 10px 30px rgba(0,0,0,0.05)',
                    border: `1px solid ${t.border}`, position:'relative'
                  }}
                >
                  <div style={{height:300, position:'relative', overflow:'hidden'}}>
                     {item.type_media === 'video' ? 
                       <div style={{position:'relative', width:'100%', height:'100%'}}>
                          <video src={item.url_media} style={{width:'100%', height:'100%', objectFit:'cover'}} muted />
                          <div style={{position:'absolute', inset:0, display:'grid', placeItems:'center', background:'rgba(0,0,0,0.2)'}}><div style={{width:50, height:50, background:'rgba(255,255,255,0.2)', backdropFilter:'blur(10px)', borderRadius:'50%', display:'grid', placeItems:'center'}}><Play fill="white" stroke="none" size={20}/></div></div>
                       </div>
                       : 
                       <img src={item.url_media} style={{width:'100%', height:'100%', objectFit:'cover'}} />
                     }
                     <div style={{position:'absolute', top:20, right:20, background:'rgba(255,255,255,0.9)', padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:800, color: '#000', backdropFilter:'blur(10px)'}}>
                        {item.prix.toLocaleString()} FCFA
                     </div>
                  </div>
                  <div style={{padding:25}}>
                     <h3 style={{margin:'0 0 5px 0', fontSize:18, fontWeight:700}}>{item.titre}</h3>
                     <p style={{margin:0, color: t.subText, fontSize:14, lineHeight:1.5}}>{item.description}</p>
                     <div style={{marginTop:20, display:'flex', alignItems:'center', gap:10, color: t.primary, fontWeight:700, fontSize:14}}>
                       Commander <ChevronRight size={16}/>
                     </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {/* --- COMMANDES --- */}
          {activeTab === 'orders' && (
             <motion.div 
               key="orders" initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:0.95}}
               style={{display:'flex', flexDirection:'column', gap:20}}
             >
                {myOrders.length === 0 ? <div style={{textAlign:'center', color: t.subText}}>Aucune commande.</div> : 
                  myOrders.map((order, i) => (
                    <motion.div key={order.id} initial={{opacity:0, x:-20}} animate={{opacity:1, x:0}} transition={{delay: i * 0.1}} style={{
                        background: t.card, padding:25, borderRadius:25, border:`1px solid ${t.border}`,
                        display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:15
                    }}>
                        <div>
                           <div style={{fontWeight:800, fontSize:18, marginBottom:5}}>{order.articles}</div>
                           <div style={{color: t.subText, fontSize:13}}>{new Date(order.created_at).toLocaleDateString()} • {parseFloat(order.total).toLocaleString()} FCFA</div>
                        </div>
                        <div style={{display:'flex', alignItems:'center', gap:15}}>
                           <div style={{
                               padding:'6px 14px', borderRadius:20, fontSize:12, fontWeight:700, 
                               background: order.statut === 'Livré' ? `${t.success}20` : order.statut === 'Annulé' ? `${t.danger}20` : `${t.warning}20`,
                               color: order.statut === 'Livré' ? t.success : order.statut === 'Annulé' ? t.danger : t.warning,
                               display:'flex', alignItems:'center', gap:6
                           }}>
                              {order.statut === 'Livré' ? <CheckCircle size={14}/> : order.statut === 'Annulé' ? <XCircle size={14}/> : <Clock size={14}/>}
                              {order.statut}
                           </div>
                           {order.statut === 'En cours' && (
                             <button onClick={() => handleCancelOrder(order.id)} style={{background: 'transparent', border:`1px solid ${t.danger}`, color: t.danger, padding:'6px 12px', borderRadius:15, cursor:'pointer', fontWeight:600, fontSize:12}}>Annuler</button>
                           )}
                        </div>
                    </motion.div>
                  ))
                }
             </motion.div>
          )}

          {/* --- CHAT --- */}
          {activeTab === 'chat' && (
            <motion.div 
              key="chat" initial={{opacity:0, scale:0.95}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:0.95}}
              style={{
                background: t.card, borderRadius:30, height:'70vh', border: `1px solid ${t.border}`,
                display:'flex', flexDirection:'column', overflow:'hidden', backdropFilter:'blur(30px)'
              }}
            >
              <div style={{flex:1, overflowY:'auto', padding:30, display:'flex', flexDirection:'column', gap:15}}>
                 {messages.length === 0 && <div style={{textAlign:'center', color: t.subText, marginTop:'20%'}}>Commencez une discussion avec nous.</div>}
                 {messages.map((msg, i) => (
                   <motion.div 
                     key={msg.id} initial={{opacity:0, y:10}} animate={{opacity:1, y:0}}
                     style={{
                       alignSelf: msg.sender_id === user.id ? 'flex-end' : 'flex-start',
                       maxWidth:'75%'
                     }}
                   >
                     <div style={{
                       padding:'12px 18px', borderRadius:20, fontSize:15, lineHeight:1.4,
                       background: msg.sender_id === user.id ? t.primary : (darkMode ? '#333' : '#E5E5EA'),
                       color: msg.sender_id === user.id ? '#fff' : (darkMode ? '#fff' : '#000'),
                       borderBottomRightRadius: msg.sender_id === user.id ? 4 : 20,
                       borderBottomLeftRadius: msg.sender_id !== user.id ? 4 : 20,
                     }}>
                        {msg.content}
                     </div>
                     <div style={{fontSize:10, color: t.subText, marginTop:5, textAlign: msg.sender_id === user.id ? 'right' : 'left', opacity:0.6}}>
                        {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                     </div>
                   </motion.div>
                 ))}
                 <div ref={chatEndRef} />
              </div>
              <form onSubmit={sendMessage} style={{padding:20, background: darkMode ? 'rgba(255,255,255,0.05)' : '#fff', display:'flex', gap:15, alignItems:'center', borderTop:`1px solid ${t.border}`}}>
                 <input 
                   value={newMessage} onChange={e=>setNewMessage(e.target.value)} placeholder="Message..." 
                   style={{flex:1, padding:14, borderRadius:25, border: `1px solid ${t.border}`, background: t.bg, color: t.text, fontSize:16, outline:'none'}}
                 />
                 <button style={{width:45, height:45, borderRadius:'50%', background: t.primary, border:'none', color:'white', display:'grid', placeItems:'center', cursor:'pointer'}}>
                    <Send size={20} style={{marginLeft:-2}}/>
                 </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* MODAL IPHONE STYLE */}
      <AnimatePresence>
        {selectedProduct && (
          <motion.div 
            initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            onClick={() => setSelectedProduct(null)}
            style={{position:'fixed', inset:0, background:'rgba(0,0,0,0.6)', backdropFilter:'blur(10px)', zIndex:200, display:'grid', placeItems:'center', padding:20}}
          >
            <motion.div 
              initial={{scale:0.9, y:20}} animate={{scale:1, y:0}} exit={{scale:0.9, opacity:0}}
              onClick={e => e.stopPropagation()}
              style={{
                width:'100%', maxWidth:400, background: t.card, borderRadius:35, padding:30, 
                boxShadow:'0 25px 50px -12p x rgba(0,0,0,0.5)', border: `1px solid ${t.border}`,
                position:'relative', overflow:'hidden'
              }}
            >
               <button onClick={()=>setSelectedProduct(null)} style={{position:'absolute', top:20, right:20, background:'#eee', border:'none', width:30, height:30, borderRadius:'50%', cursor:'pointer', color:'#333', display:'grid', placeItems:'center'}}><X size={16}/></button>
               
               <div style={{textAlign:'center', marginBottom:30}}>
                 <motion.img 
                   src={selectedProduct.url_media} 
                   style={{width:120, height:120, borderRadius:25, objectFit:'cover', marginBottom:20, boxShadow:'0 10px 20px rgba(0,0,0,0.1)'}} 
                   layoutId={`img-${selectedProduct.id}`}
                 />
                 <h2 style={{margin:0, fontSize:24, fontWeight:700}}>{selectedProduct.titre}</h2>
                 <p style={{color: t.primary, fontWeight:700, fontSize:20, marginTop:5}}>{selectedProduct.prix.toLocaleString()} FCFA</p>
               </div>

               <div style={{display:'flex', flexDirection:'column', gap:10}}>
                 <button 
                   disabled={ordering} onClick={handlePlaceOrder}
                   style={{padding:16, borderRadius:18, background: t.primary, color:'white', border:'none', fontSize:16, fontWeight:700, cursor:'pointer', display:'flex', justifyContent:'center', alignItems:'center', gap:10}}
                 >
                    {ordering ? <Loader2 className="animate-spin"/> : <Package size={20}/>}
                    {ordering ? 'Traitement...' : 'Commander via App'}
                 </button>
                 
                 <div style={{display:'flex', gap:10}}>
                    <button onClick={() => window.open(`https://wa.me/2290147880143?text=Je veux ${selectedProduct.titre}`)} style={{flex:1, padding:14, borderRadius:18, background: '#25D366', color:'white', border:'none', fontWeight:700, cursor:'pointer', display:'flex', justifyContent:'center', alignItems:'center', gap:8}}><MessageCircle size={18}/> WhatsApp</button>
                    <button onClick={() => window.open('tel:0192878702')} style={{flex:1, padding:14, borderRadius:18, background: t.text, color: t.bg, border:'none', fontWeight:700, cursor:'pointer', display:'flex', justifyContent:'center', alignItems:'center', gap:8}}><Phone size={18}/> Appel</button>
                 </div>
               </div>
               
               <div style={{marginTop:25, paddingTop:20, borderTop:`1px solid ${t.border}`, fontSize:12, color: t.subText, textAlign:'center', display:'flex', justifyContent:'center', alignItems:'center', gap:6}}>
                  <CreditCard size={14}/> Paiement sécurisé à la livraison ou Mobile Money
               </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Bottom Navigation (Mobile Only) */}
      <div style={{position:'fixed', bottom:30, left:'50%', transform:'translateX(-50%)', zIndex:90, display: window.innerWidth > 768 ? 'none' : 'flex', gap:20, background: t.glass, backdropFilter:'blur(20px)', padding:'10px 20px', borderRadius:50, boxShadow:'0 10px 30px rgba(0,0,0,0.1)', border:`1px solid ${t.border}`}}>
         <LogOut onClick={handleLogout} size={24} color="#FF3B30" style={{cursor:'pointer'}} />
      </div>

    </div>
  );
}
