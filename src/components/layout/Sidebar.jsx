import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard, ShoppingCart, CalendarDays, PackageCheck,
  BookOpen, Tag, MapPin, Users, Settings, LogOut,
  BarChart2, ClipboardList, Zap, Gift, Star, Building2,
  ChevronDown, ChevronRight,
} from 'lucide-react';
import { useState } from 'react';
import './Sidebar.css';

const NAV = [
  {
    group: 'Reporting',
    items: [
      { to: '/dashboard', icon: LayoutDashboard, label: 'KPI Overview' },
      { to: '/stock-distribution', icon: BarChart2, label: 'Distribution Stock' },
    ],
  },
  {
    group: 'Commandes & Livraison',
    items: [
      { to: '/commandes', icon: ShoppingCart, label: 'Commandes' },
      { to: '/creneaux', icon: CalendarDays, label: 'Créneaux de livraison' },
      { to: '/livraisons', icon: ClipboardList, label: 'Livraisons' },
    ],
  },
  {
    group: 'Préparation',
    items: [
      { to: '/picking', icon: PackageCheck, label: 'Sessions de Picking' },
    ],
  },
  {
    group: 'Catalogue Produit',
    items: [
      { to: '/catalogue/familles', icon: BookOpen, label: 'Familles' },
      { to: '/catalogue/categories', icon: BookOpen, label: 'Catégories' },
      { to: '/catalogue/sous-categories', icon: BookOpen, label: 'Sous-catégories' },
      { to: '/catalogue/produits', icon: Tag, label: 'Produits (SKU)' },
      { to: '/catalogue/marques', icon: Tag, label: 'Marques' },
      { to: '/catalogue/conditionnements', icon: Tag, label: 'Conditionnements' },
      { to: '/catalogue/unites', icon: Tag, label: 'Unités' },
    ],
  },
  {
    group: 'Offres & Fidélité',
    items: [
      { to: '/offres/flash-sales', icon: Zap, label: 'Flash Sales' },
      { to: '/offres/packs', icon: Gift, label: 'Packs' },
      { to: '/offres/fidelite', icon: Star, label: 'Programme Fidélité' },
    ],
  },
  {
    group: 'Réseau & Stock',
    items: [
      { to: '/reseau/geographie', icon: MapPin, label: 'Géographie' },
      { to: '/reseau/nodes', icon: Building2, label: 'Nodes' },
      { to: '/reseau/stock', icon: PackageCheck, label: 'Stock par Node' },
      { to: '/reseau/regles-vente', icon: Tag, label: 'Règles de vente' },
      { to: '/reseau/reappro', icon: Tag, label: 'Règles réappro' },
    ],
  },
  {
    group: 'Clients & Support',
    items: [
      { to: '/clients', icon: Users, label: 'Clients' },
      { to: '/support', icon: Users, label: 'Support / Chat' },
    ],
  },
  {
    group: 'Admin',
    items: [
      { to: '/admin/roles', icon: Settings, label: 'Rôles & Permissions' },
      { to: '/admin/comptes', icon: Users, label: 'Comptes Back-Office' },
      { to: '/admin/config', icon: Settings, label: 'App Configs' },
      { to: '/admin/audit', icon: ClipboardList, label: 'Log & Audit' },
    ],
  },
];

function NavGroup({ group, items, collapsed }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="nav-group">
      {!collapsed && (
        <button className="nav-group-header" onClick={() => setOpen(o => !o)}>
          <span>{group}</span>
          {open ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
        </button>
      )}
      {(open || collapsed) && items.map(({ to, icon: Icon, label }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`} title={collapsed ? label : ''}>
          <Icon size={16} />
          {!collapsed && <span>{label}</span>}
        </NavLink>
      ))}
    </div>
  );
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className={`sidebar${collapsed ? ' collapsed' : ''}`}>
      <div className="sidebar-top">
        <button className="sidebar-brand" onClick={() => setCollapsed(c => !c)}>
          <div className="brand-icon">A</div>
          {!collapsed && <span className="brand-name">ATINA</span>}
        </button>
      </div>
      <nav className="sidebar-nav">
        {NAV.map((g) => (
          <NavGroup key={g.group} {...g} collapsed={collapsed} />
        ))}
      </nav>
      <div className="sidebar-bottom">
        {!collapsed && (
          <div className="sidebar-user">
            <div className="avatar">{user?.full_name?.[0] ?? 'A'}</div>
            <div>
              <div className="font-semibold truncate" style={{ maxWidth: 120, fontSize: 13 }}>{user?.full_name}</div>
              <div className="text-sm text-muted truncate" style={{ maxWidth: 120 }}>{user?.email}</div>
            </div>
          </div>
        )}
        <button className="nav-item logout-btn" onClick={handleLogout} title="Déconnexion">
          <LogOut size={16} />
          {!collapsed && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );
}
