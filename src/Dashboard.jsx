import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { createClient } from '@supabase/supabase-js';
import { supabase, supabaseUrl, supabaseKey } from './supabaseClient';
import { 
  LayoutDashboard, ShoppingBag, Users, TrendingUp, 
  LogOut, Trash2, Package, Shield, 
  MessageSquare, Send, Menu, X, Sun, Moon,
  Search, Bell, ChevronRight, UploadCloud
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

// --- CONFIGURATION DU DESIGN ---
const THEME = {
  light: {
    bg: '#f0f2f5',
    glass: 'rgba(255, 255, 255, 0.65)',
    glassBorder: 'rgba(255, 255, 255, 0.8)',
    text: '#1d1d1f',
    textSec: '#86868b',
    primary: '#0071e3', // Apple Blue
    accent: '#2997ff',
    card: 'rgba(255, 255, 255, 0.8)',
  },
  dark: {
    bg: '#000000',
    glass: 'rgba(28, 28, 30, 0.65)',
    glassBorder: 'rgba(255, 255, 255, 0.1)',
    text: '#f5f5f7',
    textSec: '#86868b',
    primary: '#2997ff',
    accent: '#0a84ff',
    card: 'rgba(44, 44, 46, 0.8)',
  }
};

export default function Dashboard() {
  const navigate = useNavigate();
  // --- ÉTATS GLOBAUX & UI ---
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false); // Mobile
  const [activeTab, setActiveTab] = useState('stats');
  
  // --- ÉTATS DONNÉES (Gardés de ton code original) ---
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [allProfiles, setAllProfiles] = useState([]); 
  const [allMessages, setAllMessages] = useState([]); 
  const [conversations, setConversations] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [newItem, setNewItem] = useState({ titre: '', description: '', prix: '', media: null, type: 'image' });
  const [newMember, setNewMember] = useState({ email: '', password: '', role: 'client', phone: '' });
  const [teamMsg, setTeamMsg] = useState('');
  const chatEndRef = useRef(null);

  // --- LOGIQUE METIER (Identique à ton code original) ---
  useEffect(() => {
    checkUser();
    const interval = setInterval(fetchMessages, 4000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab === 'chat') chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [allMessages, selectedContact, activeTab]);

  const checkUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) { navigate('/login'); } 
    else {
      setUser(session.user);
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', session.user.id).maybeSingle();
      if (profile && profile.role === 'admin') setIsAdmin(true);
      fetchAllData();
    }
    setLoading(false);
  };

  const fetchAllData = async () => {
    const { data: prod } = await supabase.from('articles').select('*').order('created_at', { ascending: false });
    if(prod) setProducts(prod);
    const { data: ord } = await supabase.from('commandes').select('*').order('created_at', { ascending: false });
    if(ord) { setOrders(ord); calculateRevenue(ord); }
    const { data: prof } = await supabase.from('profiles').select('*').order('created_at', { ascending: false });
    if(prof) setAllProfiles(prof);
    fetchMessages();
  };

  const fetchMessages = async () => {
    const { data } = await supabase.from('messages').select('*, profiles!sender_id(email)').order('created_at', { ascending: true });
    if(data) {
      setAllMessages(data);
      const contactMap = {};
      data.forEach(msg => {
        if (msg.sender_id !== user?.id) {
           contactMap[msg.sender_id] = {
             id: msg.sender_id,
             email: msg.profiles?.email || 'Client',
             lastMsg: msg.content,
             date: msg.created_at
           };
        }
      });
      setConversations(Object.values(contactMap).sort((a,b) => new Date(b.date) - new Date(a.date)));
    }
  };

  const calculateRevenue = (ordersList) => {
    let total = 0;
    const grouped = {};
    if (ordersList.length === 0) { setTotalRevenue(0); setSalesData([]); return; }
    ordersList.forEach(order => {
      const montant = parseFloat(order.total) || 0;
      total += montant;
      const date = new Date(order.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
      if(!grouped[date]) grouped[date] = 0;
      grouped[date] += montant;
    });
    setTotalRevenue(total);
    setSalesData(Object.keys(grouped).map(k => ({ name: k, ventes: grouped[k] })).reverse());
  };

  const handleMediaUpload = async (e) => {
    try {
      setUploading(true);
      const file = e.target.files[0];
      if (!file) return;
      const fileExt = file.name.split('.').pop().toLowerCase();
      const fileName = `${Date.now()}.${fileExt}`;
      const isVideo = ['mp4', 'webm'].includes(fileExt);
      const { error } = await supabase.storage.from('medias-articles').upload(fileName, file);
      if (error) throw error;
      const { data } = supabase.storage.from('medias-articles').getPublicUrl(fileName);
      setNewItem({ ...newItem, media: data.publicUrl, type: isVideo ? 'video' : 'image' });
    } catch (error) { alert("Erreur upload"); } 
    finally { setUploading(false); }
  };

  const handleSubmitProduct = async (e) => {
    e.preventDefault();
    if (!newItem.titre || !newItem.prix || !newItem.media) { alert("Info manquante"); return; }
    await supabase.from('articles').insert([{
      titre: newItem.titre, description: newItem.description, prix: parseFloat(newItem.prix),
      url_media: newItem.media, type_media: newItem.type
    }]);
    setNewItem({ titre: '', description: '', prix: '', media: null, type: 'image' });
    fetchAllData();
  };

  const handleDeleteProduct = async (id) => {
    if(!confirm("Supprimer ?")) return;
    await supabase.from('articles').delete().eq('id', id);
    fetchAllData();
  };

  const updateOrderStatus = async (id, status) => {
    await supabase.from('commandes').update({ statut: status }).eq('id', id);
    fetchAllData();
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if(!newMessage.trim() || !selectedContact) return;
    await supabase.from('messages').insert([{ 
      sender_id: user.id, content: newMessage, receiver_id: selectedContact.id 
    }]);
    setNewMessage('');
    fetchMessages();
  };

  const handleCreateMember = async (e) => {
    e.preventDefault();
    setTeamMsg('Création en cours...');
    try {
      const tempClient = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
      const { data: authData, error: authError } = await tempClient.auth.signUp({ 
        email: newMember.email, 
        password: newMember.password 
      });
      if (authError) throw authError;
      setTimeout(async () => {
        const { error: profileError } = await supabase.from('profiles')
          .update({ role: newMember.role, phone: newMember.phone })
          .eq('id', authData.user.id);
        if (profileError) setTeamMsg("Erreur profil: " + profileError.message);
        else {
          setTeamMsg(`Succès ! ${newMember.email} ajouté.`);
          setNewMember({ email: '', password: '', role: 'client', phone: '' });
          fetchAllData();
        }
      }, 2000);
    } catch (error) { setTeamMsg('Erreur : ' + error.message); }
  };

  const handleLogout = async () => { await supabase.auth.signOut(); navigate('/'); };

  const safeProfiles = allProfiles || [];
  const clientsList = safeProfiles.filter(p => p.role !== 'admin');
  const teamList = safeProfiles.filter(p => p.role === 'admin');
  const activeMessages = selectedContact ? allMessages.filter(m => (m.sender_id === selectedContact.id) || (m.sender_id === user.id && m.receiver_id === selectedContact.id)) : [];

  // --- ANIMATION VARIANTS ---
  const containerVars = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.1 } } };
  const itemVars = { hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1 } };

  if (loading) return (
    <div style={{height:'100vh', display:'grid', placeItems:'center', background: darkMode ? '#000' : '#fff', color: darkMode ? '#fff' : '#000'}}>
      <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }}>
        <Package size={40} />
      </motion.div>
    </div>
  );

  // --- STYLES DYNAMIQUES ---
  const currentTheme = darkMode ? THEME.dark : THEME.light;

  return (
    <div style={{
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
      background: currentTheme.bg,
      color: currentTheme.text,
      minHeight: '100vh',
      overflow: 'hidden',
      position: 'relative',
      transition: 'background 0.5s ease'
    }}>
      {/* Background Animé "Blob" */}
      <div className="ambient-bg" style={{
         position:'fixed', top:'-50%', left:'-50%', width:'200%', height:'200%',
         background: `radial-gradient(circle at 50% 50%, ${darkMode ? '#1c1c1e' : '#e0e7ff'}, transparent 60%), radial-gradient(circle at 80% 20%, ${darkMode ? '#0a84ff22' : '#ec489922'}, transparent 40%)`,
         zIndex: 0, pointerEvents: 'none', filter: 'blur(80px)', animation: 'spin 60s linear infinite'
      }} />
      <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>

      {/* Main Layout Container */}
      <div style={{ display: 'flex', height: '100vh', position: 'relative', zIndex: 1 }}>
        
        {/* MOBILE OVERLAY */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:99, backdropFilter:'blur(5px)' }}
            />
          )}
        </AnimatePresence>

        {/* SIDEBAR (Responsive) */}
        <motion.aside 
          initial={false}
          animate={{ x: (sidebarOpen || window.innerWidth > 900) ? 0 : -300 }}
          style={{
            width: 280, padding: '30px 20px', display: 'flex', flexDirection: 'column',
            background: currentTheme.glass, borderRight: `1px solid ${currentTheme.glassBorder}`,
            backdropFilter: 'blur(25px)', WebkitBackdropFilter: 'blur(25px)',
            position: window.innerWidth <= 900 ? 'fixed' : 'relative', height: '100%', zIndex: 100,
            left: 0, top: 0
          }}
        >
           <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:50, paddingLeft:10}}>
             <div style={{background: currentTheme.primary, padding:8, borderRadius:12, color:'white'}}>
                <LayoutDashboard size={24} />
             </div>
             <span style={{fontSize:20, fontWeight:700, letterSpacing:-0.5}}>AdminOS</span>
             {window.innerWidth <= 900 && <button onClick={() => setSidebarOpen(false)} style={{marginLeft:'auto', background:'transparent', border:'none', color: currentTheme.text}}><X /></button>}
           </div>

           <nav style={{flex:1, display:'flex', flexDirection:'column', gap:5}}>
             {[
               { id: 'stats', label: 'Vue d\'ensemble', icon: TrendingUp },
               { id: 'products', label: 'Produits', icon: ShoppingBag },
               { id: 'orders', label: 'Commandes', icon: Package },
               { id: 'chat', label: 'Messages', icon: MessageSquare },
               { id: 'clients', label: 'Clients', icon: Users, section: 'Utilisateurs' },
               { id: 'team', label: 'Équipe', icon: Shield },
             ].map((item, i) => (
               <React.Fragment key={item.id}>
                 {item.section && <div style={{marginTop:20, marginBottom:10, paddingLeft:12, fontSize:11, fontWeight:700, textTransform:'uppercase', color: currentTheme.textSec, letterSpacing:1}}>{item.section}</div>}
                 <motion.button
                   whileHover={{ scale: 1.02, x: 5 }}
                   whileTap={{ scale: 0.98 }}
                   onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }}
                   style={{
                     display:'flex', alignItems:'center', gap:12, padding:'12px 16px', borderRadius:14,
                     background: activeTab === item.id ? currentTheme.primary : 'transparent',
                     color: activeTab === item.id ? '#fff' : currentTheme.textSec,
                     border: 'none', cursor: 'pointer', fontSize:15, fontWeight:600,
                     transition: 'all 0.2s ease', textAlign:'left', width:'100%'
                   }}
                 >
                   <item.icon size={18} /> {item.label}
                 </motion.button>
               </React.Fragment>
             ))}
           </nav>

           <div style={{marginTop:'auto', paddingTop:20, borderTop:`1px solid ${currentTheme.glassBorder}`}}>
              <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:15}}>
                 <span style={{fontSize:12, fontWeight:600, color: currentTheme.textSec}}>Mode {darkMode ? 'Sombre' : 'Clair'}</span>
                 <motion.div 
                   onClick={() => setDarkMode(!darkMode)}
                   style={{width:44, height:24, background: darkMode ? '#333' : '#e0e0e0', borderRadius:20, position:'relative', cursor:'pointer', padding:2}}
                 >
                    <motion.div 
                      layout 
                      transition={{type:'spring', stiffness:700, damping:30}}
                      style={{
                        width:20, height:20, borderRadius:'50%', background:'white', 
                        display:'grid', placeItems:'center',
                        x: darkMode ? 20 : 0
                      }}
                    >
                      {darkMode ? <Moon size={12} color="#000"/> : <Sun size={12} color="#f59e0b"/>}
                    </motion.div>
                 </motion.div>
              </div>
              <button onClick={handleLogout} style={{width:'100%', display:'flex', alignItems:'center', gap:10, color:'#ef4444', background:'rgba(239,68,68,0.1)', border:'none', padding:12, borderRadius:12, fontWeight:600, cursor:'pointer'}}>
                <LogOut size={16}/> Déconnexion
              </button>
           </div>
        </motion.aside>

        {/* MAIN CONTENT */}
        <main style={{flex:1, overflowY:'auto', padding:'20px 40px', position:'relative'}}>
          {/* Header Mobile/Desktop */}
          <header style={{display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:40, paddingTop:10}}>
             <div style={{display:'flex', alignItems:'center', gap:15}}>
               {window.innerWidth <= 900 && (
                 <button onClick={() => setSidebarOpen(true)} style={{background: currentTheme.card, border:'none', padding:10, borderRadius:10, cursor:'pointer', color: currentTheme.text}}>
                   <Menu size={20}/>
                 </button>
               )}
               <h2 style={{fontSize:28, fontWeight:800, margin:0, letterSpacing:-0.5}}>
                 {activeTab === 'stats' && 'Dashboard'}
                 {activeTab === 'products' && 'Catalogue'}
                 {activeTab === 'orders' && 'Suivi Commandes'}
                 {activeTab === 'chat' && 'Inbox'}
                 {activeTab === 'clients' && 'Base Clients'}
                 {activeTab === 'team' && 'Administration'}
               </h2>
             </div>
             <div style={{display:'flex', gap:15}}>
               <div style={{width:40, height:40, borderRadius:'50%', background: currentTheme.card, display:'grid', placeItems:'center', boxShadow:'0 4px 12px rgba(0,0,0,0.05)'}}>
                 <Bell size={18} color={currentTheme.text}/>
               </div>
               <div style={{display:'flex', alignItems:'center', gap:10, background: currentTheme.card, padding:'5px 15px 5px 5px', borderRadius:30, boxShadow:'0 4px 12px rgba(0,0,0,0.05)'}}>
                  <div style={{width:32, height:32, borderRadius:'50%', background:'linear-gradient(45deg, #0071e3, #ec4899)', color:'white', display:'grid', placeItems:'center', fontSize:14, fontWeight:700}}>
                    {user?.email?.[0].toUpperCase()}
                  </div>
                  <span style={{fontSize:13, fontWeight:600, display: window.innerWidth<600?'none':'block'}}>{user?.email}</span>
               </div>
             </div>
          </header>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              variants={containerVars}
              initial="hidden"
              animate="show"
              exit={{ opacity: 0, y: -10 }}
              style={{maxWidth:1200, margin:'0 auto', paddingBottom:50}}
            >
              
              {/* --- VUE STATS --- */}
              {activeTab === 'stats' && (
                <>
                  <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:20, marginBottom:30}}>
                    {[
                      { title: 'Chiffre d\'affaires', val: `${totalRevenue.toLocaleString()} FCFA`, icon: TrendingUp, color: '#10b981' },
                      { title: 'Clients Actifs', val: clientsList.length, icon: Users, color: '#3b82f6' },
                      { title: 'Total Commandes', val: orders.length, icon: Package, color: '#f59e0b' },
                    ].map((stat, i) => (
                      <motion.div key={i} variants={itemVars} whileHover={{y:-5}} style={{background: currentTheme.card, backdropFilter:'blur(20px)', padding:25, borderRadius:24, boxShadow:'0 10px 30px -10px rgba(0,0,0,0.05)', border:`1px solid ${currentTheme.glassBorder}`}}>
                        <div style={{display:'flex', justifyContent:'space-between', alignItems:'start'}}>
                          <div>
                            <div style={{color: currentTheme.textSec, fontSize:14, fontWeight:600, marginBottom:5}}>{stat.title}</div>
                            <div style={{fontSize:28, fontWeight:800, letterSpacing:-1}}>{stat.val}</div>
                          </div>
                          <div style={{background: `${stat.color}20`, padding:12, borderRadius:16, color: stat.color}}>
                            <stat.icon size={22} />
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <motion.div variants={itemVars} style={{background: currentTheme.card, padding:30, borderRadius:30, height:450, boxShadow:'0 20px 40px -20px rgba(0,0,0,0.1)', border:`1px solid ${currentTheme.glassBorder}`}}>
                    <h3 style={{marginBottom:25, fontSize:18, fontWeight:700}}>Analyse des Ventes</h3>
                    <ResponsiveContainer width="100%" height="90%">
                      <AreaChart data={salesData}>
                        <defs>
                          <linearGradient id="colorVentes" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={currentTheme.primary} stopOpacity={0.3}/>
                            <stop offset="95%" stopColor={currentTheme.primary} stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={currentTheme.textSec} opacity={0.1}/>
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: currentTheme.textSec, fontSize:12}} dy={10}/>
                        <YAxis axisLine={false} tickLine={false} tick={{fill: currentTheme.textSec, fontSize:12}}/>
                        <Tooltip contentStyle={{background: currentTheme.bg, borderRadius:10, border:'none', boxShadow:'0 10px 20px rgba(0,0,0,0.2)'}}/>
                        <Area type="monotone" dataKey="ventes" stroke={currentTheme.primary} strokeWidth={3} fillOpacity={1} fill="url(#colorVentes)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </motion.div>
                </>
              )}

              {/* --- VUE PRODUITS --- */}
              {activeTab === 'products' && (
                 <>
                   <motion.div variants={itemVars} style={{background: currentTheme.card, padding:25, borderRadius:24, marginBottom:30, border:`1px solid ${currentTheme.glassBorder}`}}>
                     <h3 style={{marginTop:0}}>Nouveau Produit</h3>
                     <form onSubmit={handleSubmitProduct} style={{display:'flex', flexWrap:'wrap', gap:15}}>
                       <input placeholder="Titre du produit..." value={newItem.titre} onChange={e=>setNewItem({...newItem, titre:e.target.value})} style={{flex:'1 1 300px', padding:14, borderRadius:12, border:'none', background: darkMode?'rgba(255,255,255,0.05)':'#f1f5f9', color: currentTheme.text}} />
                       <input type="number" placeholder="Prix" value={newItem.prix} onChange={e=>setNewItem({...newItem, prix:e.target.value})} style={{flex:'1 1 150px', padding:14, borderRadius:12, border:'none', background: darkMode?'rgba(255,255,255,0.05)':'#f1f5f9', color: currentTheme.text}} />
                       <label style={{flex:'1 1 200px', cursor:'pointer', background: darkMode?'rgba(255,255,255,0.05)':'#f1f5f9', padding:14, borderRadius:12, display:'flex', alignItems:'center', gap:10, color: currentTheme.textSec}}>
                          <UploadCloud size={18}/> {uploading ? 'Chargement...' : (newItem.media ? 'Média chargé' : 'Ajouter Média')}
                          <input type="file" hidden accept="image/*,video/*" onChange={handleMediaUpload} />
                       </label>
                       <button style={{padding:'14px 30px', background: currentTheme.primary, color:'white', border:'none', borderRadius:12, fontWeight:700, cursor:'pointer'}}>Publier</button>
                     </form>
                   </motion.div>

                   <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:25}}>
                     {products.map(p => (
                       <motion.div key={p.id} variants={itemVars} layout whileHover={{y:-10}} style={{background: currentTheme.card, borderRadius:20, overflow:'hidden', position:'relative', boxShadow:'0 10px 20px rgba(0,0,0,0.05)', border:`1px solid ${currentTheme.glassBorder}`}}>
                         <div style={{height:180, background:'#eee'}}>
                           {p.type_media === 'video' ? 
                             <video src={p.url_media} style={{width:'100%', height:'100%', objectFit:'cover'}} muted loop onMouseOver={e=>e.target.play()} onMouseOut={e=>e.target.pause()} /> :
                             <img src={p.url_media} style={{width:'100%', height:'100%', objectFit:'cover'}} />
                           }
                         </div>
                         <div style={{padding:15}}>
                           <div style={{fontWeight:700, marginBottom:5}}>{p.titre}</div>
                           <div style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                              <span style={{color: currentTheme.primary, fontWeight:900}}>{parseFloat(p.prix).toLocaleString()} FCFA</span>
                              <button onClick={() => handleDeleteProduct(p.id)} style={{background:'#fee2e2', color:'#ef4444', border:'none', width:30, height:30, borderRadius:10, cursor:'pointer', display:'grid', placeItems:'center'}}><Trash2 size={14}/></button>
                           </div>
                         </div>
                       </motion.div>
                     ))}
                   </div>
                 </>
              )}

              {/* --- VUE COMMANDES --- */}
              {activeTab === 'orders' && (
                <div style={{display:'flex', flexDirection:'column', gap:15}}>
                  {orders.map((order, i) => (
                    <motion.div key={order.id} variants={itemVars} style={{display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', padding:20, background: currentTheme.card, borderRadius:20, border:`1px solid ${currentTheme.glassBorder}`}}>
                       <div style={{display:'flex', gap:15, alignItems:'center'}}>
                          <div style={{width:50, height:50, borderRadius:15, background: currentTheme.bg, display:'grid', placeItems:'center', fontWeight:900, color: currentTheme.textSec}}>#{i+1}</div>
                          <div>
                             <div style={{fontWeight:700, fontSize:16}}>{order.client_nom}</div>
                             <div style={{fontSize:13, color: currentTheme.textSec}}>{new Date(order.created_at).toLocaleDateString()} • {order.articles}</div>
                          </div>
                       </div>
                       <div style={{display:'flex', alignItems:'center', gap:20, marginTop: window.innerWidth < 600 ? 15 : 0}}>
                          <div style={{fontWeight:900, fontSize:18}}>{parseFloat(order.total).toLocaleString()} <span style={{fontSize:12, color: currentTheme.textSec}}>FCFA</span></div>
                          <button 
                            onClick={() => updateOrderStatus(order.id, order.statut === 'Livré' ? 'En cours' : 'Livré')}
                            style={{
                              padding:'8px 16px', borderRadius:20, border:'none', fontWeight:700, cursor:'pointer', fontSize:12,
                              background: order.statut === 'Livré' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(245, 158, 11, 0.15)',
                              color: order.statut === 'Livré' ? '#10b981' : '#f59e0b'
                            }}
                          >
                            {order.statut}
                          </button>
                       </div>
                    </motion.div>
                  ))}
                </div>
              )}

              {/* --- VUE MESSAGERIE --- */}
              {activeTab === 'chat' && (
                <motion.div variants={itemVars} style={{display:'flex', height:'65vh', background: currentTheme.card, borderRadius:24, overflow:'hidden', border:`1px solid ${currentTheme.glassBorder}`}}>
                  <div style={{width: window.innerWidth < 768 ? (selectedContact ? 0 : '100%') : 300, borderRight:`1px solid ${currentTheme.glassBorder}`, background: darkMode ? 'rgba(0,0,0,0.2)' : '#f8fafc', display:'flex', flexDirection:'column'}}>
                    <div style={{padding:20, fontWeight:800, fontSize:18}}>Discussions</div>
                    <div style={{flex:1, overflowY:'auto'}}>
                      {conversations.map(c => (
                        <div key={c.id} onClick={() => setSelectedContact(c)} style={{padding:15, cursor:'pointer', background: selectedContact?.id === c.id ? (darkMode ? 'rgba(255,255,255,0.05)' : 'white') : 'transparent', borderLeft: selectedContact?.id === c.id ? `4px solid ${currentTheme.primary}` : '4px solid transparent'}}>
                           <div style={{fontWeight:700, fontSize:14}}>{c.email.split('@')[0]}</div>
                           <div style={{fontSize:12, color: currentTheme.textSec, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{c.lastMsg}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div style={{flex:1, display: window.innerWidth < 768 && !selectedContact ? 'none' : 'flex', flexDirection:'column', background: currentTheme.card}}>
                     {selectedContact ? (
                       <>
                         <div style={{padding:15, borderBottom:`1px solid ${currentTheme.glassBorder}`, display:'flex', alignItems:'center', gap:10}}>
                            {window.innerWidth < 768 && <button onClick={()=>setSelectedContact(null)} style={{background:'none', border:'none', color:currentTheme.text}}><ChevronRight style={{transform:'rotate(180deg)'}}/></button>}
                            <div style={{fontWeight:700}}>{selectedContact.email}</div>
                         </div>
                         <div style={{flex:1, overflowY:'auto', padding:20, display:'flex', flexDirection:'column', gap:10}}>
                            {activeMessages.map(msg => (
                              <div key={msg.id} style={{alignSelf: msg.sender_id === user.id ? 'flex-end' : 'flex-start', maxWidth:'70%'}}>
                                <div style={{
                                  padding:'10px 16px', borderRadius:20, fontSize:14,
                                  background: msg.sender_id === user.id ? currentTheme.primary : (darkMode ? '#333' : '#e2e8f0'),
                                  color: msg.sender_id === user.id ? 'white' : currentTheme.text,
                                  borderBottomRightRadius: msg.sender_id === user.id ? 4 : 20,
                                  borderBottomLeftRadius: msg.sender_id !== user.id ? 4 : 20
                                }}>
                                  {msg.content}
                                </div>
                              </div>
                            ))}
                            <div ref={chatEndRef} />
                         </div>
                         <form onSubmit={sendMessage} style={{padding:15, borderTop:`1px solid ${currentTheme.glassBorder}`, display:'flex', gap:10}}>
                            <input value={newMessage} onChange={e=>setNewMessage(e.target.value)} placeholder="Écrire un message..." style={{flex:1, padding:12, borderRadius:20, border:'none', background: darkMode ? '#333' : '#f1f5f9', color: currentTheme.text}} />
                            <button style={{width:40, height:40, borderRadius:'50%', background: currentTheme.primary, border:'none', color:'white', display:'grid', placeItems:'center', cursor:'pointer'}}><Send size={18}/></button>
                         </form>
                       </>
                     ) : (
                       <div style={{height:'100%', display:'grid', placeItems:'center', color: currentTheme.textSec}}>Sélectionnez une conversation</div>
                     )}
                  </div>
                </motion.div>
              )}

              {/* --- VUES UTILISATEURS (CLIENTS & TEAM) --- */}
              {(activeTab === 'clients' || activeTab === 'team') && (
                <motion.div variants={itemVars} style={{background: currentTheme.card, borderRadius:24, overflow:'hidden', border:`1px solid ${currentTheme.glassBorder}`, padding:5}}>
                   {activeTab === 'team' && isAdmin && (
                     <div style={{padding:20, background: darkMode?'rgba(255,255,255,0.03)':'#f8fafc', margin:10, borderRadius:15}}>
                       <h4 style={{marginTop:0, marginBottom:15}}>Ajouter un membre</h4>
                       <form onSubmit={handleCreateMember} style={{display:'flex', gap:10, flexWrap:'wrap'}}>
                          <input placeholder="Email" value={newMember.email} onChange={e=>setNewMember({...newMember, email:e.target.value})} style={{padding:10, borderRadius:8, border:'1px solid #ddd', flex:1}} />
                          <input type="password" placeholder="Mot de passe" value={newMember.password} onChange={e=>setNewMember({...newMember, password:e.target.value})} style={{padding:10, borderRadius:8, border:'1px solid #ddd', flex:1}} />
                          <select value={newMember.role} onChange={e=>setNewMember({...newMember, role:e.target.value})} style={{padding:10, borderRadius:8, border:'1px solid #ddd'}}><option value="client">Client</option><option value="admin">Admin</option></select>
                          <button style={{background: currentTheme.text, color: currentTheme.bg, padding:'10px 20px', borderRadius:8, border:'none', cursor:'pointer'}}>Ajouter</button>
                       </form>
                       {teamMsg && <div style={{marginTop:10, color: currentTheme.primary, fontSize:13}}>{teamMsg}</div>}
                     </div>
                   )}
                   <table style={{width:'100%', borderCollapse:'collapse'}}>
                     <thead>
                       <tr style={{borderBottom:`1px solid ${currentTheme.glassBorder}`, color: currentTheme.textSec}}>
                         <th style={{padding:20, textAlign:'left'}}>Email</th>
                         <th style={{padding:20, textAlign:'left'}}>Téléphone</th>
                         <th style={{padding:20, textAlign:'left'}}>Statut</th>
                       </tr>
                     </thead>
                     <tbody>
                       {(activeTab === 'clients' ? clientsList : teamList).map((u, i) => (
                         <tr key={i} style={{borderBottom:`1px solid ${currentTheme.glassBorder}`}}>
                           <td style={{padding:20, fontWeight:600}}>{u.email}</td>
                           <td style={{padding:20, color: currentTheme.textSec}}>{u.phone || '-'}</td>
                           <td style={{padding:20}}>
                              <span style={{padding:'5px 12px', borderRadius:20, fontSize:11, fontWeight:800, background: u.role==='admin' ? '#fce7f3' : '#dbeafe', color: u.role==='admin' ? '#ec4899' : '#3b82f6'}}>
                                {u.role.toUpperCase()}
                              </span>
                           </td>
                         </tr>
                       ))}
                     </tbody>
                   </table>
                </motion.div>
              )}

            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
