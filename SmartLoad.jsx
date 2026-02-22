import { useState, useEffect, useRef } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const MOCK_USERS = [
  { id: 1, email: "admin@smartload.com", password: "admin123", role: "admin", name: "Alex Morgan" },
  { id: 2, email: "shipper@smartload.com", password: "ship123", role: "shipper", name: "Jordan Blake" },
  { id: 3, email: "driver@smartload.com", password: "drive123", role: "driver", name: "Sam Rivera" },
];

const MOCK_TRUCKS = [
  { id: "TRK-001", driver: "Sam Rivera", driverId: 3, maxCapacity: 20000, currentLoad: 16500, status: "active", plate: "KA-01-AB-1234" },
  { id: "TRK-002", driver: "Mike Torres", driverId: 4, maxCapacity: 15000, currentLoad: 14800, status: "active", plate: "KA-02-CD-5678" },
  { id: "TRK-003", driver: "Priya Nair", driverId: 5, maxCapacity: 25000, currentLoad: 8000, status: "active", plate: "KA-03-EF-9012" },
  { id: "TRK-004", driver: "Unassigned", driverId: null, maxCapacity: 18000, currentLoad: 0, status: "idle", plate: "KA-04-GH-3456" },
];

const MOCK_VIOLATIONS = [
  { id: 1, truckId: "TRK-002", driver: "Mike Torres", attempted: 16200, maxCapacity: 15000, time: "2025-02-21 14:32", action: "Booking Blocked" },
  { id: 2, truckId: "TRK-001", driver: "Sam Rivera", attempted: 21000, maxCapacity: 20000, time: "2025-02-20 09:15", action: "Trip Blocked" },
  { id: 3, truckId: "TRK-003", driver: "Priya Nair", attempted: 26500, maxCapacity: 25000, time: "2025-02-19 17:45", action: "Booking Blocked" },
];

const MOCK_SHIPMENTS = [
  { id: "SHP-001", shipper: "Jordan Blake", from: "Mumbai", to: "Delhi", cargo: "Electronics", weight: 16500, truck: "TRK-001", status: "In Transit", date: "2025-02-22", safe: true },
  { id: "SHP-002", shipper: "Jordan Blake", from: "Chennai", to: "Bangalore", cargo: "Textiles", weight: 14800, truck: "TRK-002", status: "Near Limit", date: "2025-02-22", safe: false },
  { id: "SHP-003", shipper: "Jordan Blake", from: "Pune", to: "Hyderabad", cargo: "Auto Parts", weight: 8000, truck: "TRK-003", status: "Delivered", date: "2025-02-20", safe: true },
];

const MOCK_SHIPPERS = [
  { id: 1, name: "Jordan Blake", email: "shipper@smartload.com", company: "BlakeCargo Ltd.", status: "active", shipments: 34 },
  { id: 2, name: "Anita Sharma", email: "anita@shipsmart.com", company: "ShipSmart Inc.", status: "active", shipments: 18 },
  { id: 3, name: "Leo Chen", email: "leo@fastfreight.com", company: "FastFreight Co.", status: "inactive", shipments: 7 },
];

const WEEKLY_DATA = [
  { day: "Mon", loads: 12, violations: 1 },
  { day: "Tue", loads: 18, violations: 2 },
  { day: "Wed", loads: 15, violations: 0 },
  { day: "Thu", loads: 22, violations: 3 },
  { day: "Fri", loads: 19, violations: 1 },
  { day: "Sat", loads: 8, violations: 0 },
  { day: "Sun", loads: 5, violations: 0 },
];

// ─── UTILITIES ────────────────────────────────────────────────────────────────
const pct = (load, max) => Math.round((load / max) * 100);

const loadStatus = (load, max) => {
  const p = pct(load, max);
  if (p > 100) return { label: "OVERLOAD", color: "#EF4444", bg: "#FEF2F2", text: "text-red" };
  if (p >= 90) return { label: "NEAR LIMIT", color: "#F59E0B", bg: "#FFFBEB", text: "text-orange" };
  return { label: "SAFE", color: "#10B981", bg: "#F0FDF4", text: "text-green" };
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const globalStyle = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Mono:wght@400;700&display=swap');

  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --navy: #1E3A8A;
    --navy-dark: #162d6e;
    --navy-light: #2563EB;
    --white: #FFFFFF;
    --grey-50: #F8FAFC;
    --grey-100: #F1F5F9;
    --grey-200: #E2E8F0;
    --grey-300: #CBD5E1;
    --grey-500: #64748B;
    --grey-700: #334155;
    --grey-900: #0F172A;
    --green: #10B981;
    --green-light: #D1FAE5;
    --orange: #F59E0B;
    --orange-light: #FEF3C7;
    --red: #EF4444;
    --red-light: #FEE2E2;
    --shadow-sm: 0 1px 3px rgba(0,0,0,0.08), 0 1px 2px rgba(0,0,0,0.06);
    --shadow: 0 4px 16px rgba(0,0,0,0.08);
    --shadow-lg: 0 10px 40px rgba(0,0,0,0.12);
    --radius: 12px;
    --radius-sm: 8px;
  }

  body { font-family: 'DM Sans', sans-serif; background: var(--grey-50); color: var(--grey-900); }

  .app { min-height: 100vh; display: flex; flex-direction: column; }

  /* LOGIN */
  .login-page {
    min-height: 100vh;
    background: linear-gradient(135deg, #0F172A 0%, #1E3A8A 50%, #1e40af 100%);
    display: flex; align-items: center; justify-content: center;
    padding: 24px;
    position: relative;
    overflow: hidden;
  }
  .login-page::before {
    content: '';
    position: absolute; inset: 0;
    background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
  }
  .login-card {
    background: rgba(255,255,255,0.97);
    border-radius: 20px;
    padding: 48px;
    width: 100%; max-width: 440px;
    box-shadow: 0 24px 80px rgba(0,0,0,0.3);
    position: relative;
    backdrop-filter: blur(10px);
  }
  .login-logo { display: flex; align-items: center; gap: 12px; margin-bottom: 32px; }
  .login-logo-icon {
    width: 48px; height: 48px; background: var(--navy);
    border-radius: 12px; display: flex; align-items: center; justify-content: center;
    color: white; font-size: 22px; font-weight: 700; font-family: 'Space Mono', monospace;
  }
  .login-logo-text { font-size: 24px; font-weight: 700; color: var(--navy); }
  .login-logo-sub { font-size: 12px; color: var(--grey-500); font-weight: 500; letter-spacing: 1px; text-transform: uppercase; }
  .login-title { font-size: 28px; font-weight: 700; color: var(--grey-900); margin-bottom: 8px; }
  .login-sub { color: var(--grey-500); margin-bottom: 32px; font-size: 14px; }

  .form-group { margin-bottom: 20px; }
  .form-label { display: block; font-size: 13px; font-weight: 600; color: var(--grey-700); margin-bottom: 8px; letter-spacing: 0.3px; }
  .form-input {
    width: 100%; padding: 12px 16px;
    border: 1.5px solid var(--grey-200); border-radius: var(--radius-sm);
    font-family: 'DM Sans', sans-serif; font-size: 15px;
    color: var(--grey-900); background: var(--grey-50);
    transition: all 0.2s; outline: none;
  }
  .form-input:focus { border-color: var(--navy-light); background: white; box-shadow: 0 0 0 3px rgba(37,99,235,0.1); }
  .form-select { appearance: none; cursor: pointer; }

  .btn {
    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
    padding: 12px 20px; border-radius: var(--radius-sm);
    font-family: 'DM Sans', sans-serif; font-size: 14px; font-weight: 600;
    cursor: pointer; border: none; transition: all 0.2s; text-decoration: none;
    white-space: nowrap;
  }
  .btn-primary { background: var(--navy); color: white; }
  .btn-primary:hover { background: var(--navy-dark); transform: translateY(-1px); box-shadow: 0 4px 12px rgba(30,58,138,0.3); }
  .btn-success { background: var(--green); color: white; }
  .btn-success:hover { background: #059669; transform: translateY(-1px); }
  .btn-danger { background: var(--red); color: white; }
  .btn-danger:hover { background: #DC2626; transform: translateY(-1px); }
  .btn-warning { background: var(--orange); color: white; }
  .btn-warning:hover { background: #D97706; }
  .btn-ghost { background: transparent; color: var(--grey-700); border: 1.5px solid var(--grey-200); }
  .btn-ghost:hover { background: var(--grey-100); border-color: var(--grey-300); }
  .btn-sm { padding: 8px 14px; font-size: 13px; }
  .btn-full { width: 100%; }
  .btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none !important; box-shadow: none !important; }

  .quick-logins { margin-top: 24px; padding-top: 24px; border-top: 1px solid var(--grey-200); }
  .quick-logins-label { font-size: 12px; color: var(--grey-500); font-weight: 500; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
  .quick-login-btns { display: flex; gap: 8px; flex-wrap: wrap; }
  .quick-btn {
    flex: 1; min-width: 80px; padding: 8px 12px;
    border-radius: 8px; border: 1.5px solid var(--grey-200);
    background: white; cursor: pointer; font-size: 12px; font-weight: 600;
    color: var(--grey-700); font-family: 'DM Sans', sans-serif;
    transition: all 0.2s;
  }
  .quick-btn:hover { border-color: var(--navy-light); color: var(--navy); background: #EFF6FF; }

  /* LAYOUT */
  .layout { display: flex; min-height: 100vh; }

  .sidebar {
    width: 260px; min-height: 100vh;
    background: var(--grey-900);
    display: flex; flex-direction: column;
    position: fixed; left: 0; top: 0; bottom: 0; z-index: 100;
    transition: transform 0.3s;
  }
  .sidebar-logo {
    padding: 24px 20px; border-bottom: 1px solid rgba(255,255,255,0.08);
    display: flex; align-items: center; gap: 12px;
  }
  .sidebar-logo-icon {
    width: 40px; height: 40px; background: var(--navy-light);
    border-radius: 10px; display: flex; align-items: center; justify-content: center;
    color: white; font-size: 16px; font-weight: 700; font-family: 'Space Mono', monospace;
  }
  .sidebar-logo-text { color: white; font-size: 18px; font-weight: 700; }
  .sidebar-logo-sub { color: rgba(255,255,255,0.4); font-size: 10px; font-weight: 500; letter-spacing: 1px; text-transform: uppercase; }

  .sidebar-nav { flex: 1; padding: 16px 12px; overflow-y: auto; }
  .nav-section-label {
    font-size: 10px; font-weight: 700; color: rgba(255,255,255,0.3);
    letter-spacing: 1.5px; text-transform: uppercase;
    padding: 12px 8px 8px;
  }
  .nav-item {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 12px; border-radius: 8px; margin-bottom: 2px;
    cursor: pointer; color: rgba(255,255,255,0.6);
    font-size: 14px; font-weight: 500; transition: all 0.15s;
    border: none; background: none; width: 100%; text-align: left; font-family: 'DM Sans', sans-serif;
  }
  .nav-item:hover { background: rgba(255,255,255,0.06); color: rgba(255,255,255,0.9); }
  .nav-item.active { background: var(--navy-light); color: white; }
  .nav-icon { font-size: 16px; width: 20px; text-align: center; }

  .sidebar-footer {
    padding: 16px 12px; border-top: 1px solid rgba(255,255,255,0.08);
  }
  .user-card {
    display: flex; align-items: center; gap: 12px;
    padding: 10px 12px; border-radius: 8px;
    background: rgba(255,255,255,0.05);
  }
  .user-avatar {
    width: 36px; height: 36px; border-radius: 50%;
    background: var(--navy-light); display: flex; align-items: center; justify-content: center;
    color: white; font-size: 14px; font-weight: 700;
  }
  .user-name { color: white; font-size: 13px; font-weight: 600; }
  .user-role { color: rgba(255,255,255,0.4); font-size: 11px; font-weight: 500; text-transform: capitalize; }
  .logout-btn {
    margin-top: 8px; background: none; border: none; color: rgba(255,255,255,0.4);
    font-size: 12px; cursor: pointer; font-family: 'DM Sans', sans-serif; padding: 4px 12px;
    transition: color 0.2s; text-align: left;
  }
  .logout-btn:hover { color: var(--red); }

  /* MAIN */
  .main { margin-left: 260px; flex: 1; display: flex; flex-direction: column; }
  .topbar {
    background: white; border-bottom: 1px solid var(--grey-200);
    padding: 16px 32px; display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; z-index: 50; box-shadow: var(--shadow-sm);
  }
  .topbar-title { font-size: 20px; font-weight: 700; color: var(--grey-900); }
  .topbar-sub { font-size: 13px; color: var(--grey-500); }
  .topbar-right { display: flex; align-items: center; gap: 16px; }
  .topbar-badge {
    background: var(--red-light); color: var(--red); border-radius: 20px;
    padding: 4px 12px; font-size: 12px; font-weight: 700;
  }

  .page-content { padding: 32px; flex: 1; }

  /* CARDS */
  .card {
    background: white; border-radius: var(--radius);
    padding: 24px; box-shadow: var(--shadow-sm);
    border: 1px solid var(--grey-100);
  }
  .card-title { font-size: 16px; font-weight: 700; color: var(--grey-900); margin-bottom: 4px; }
  .card-sub { font-size: 13px; color: var(--grey-500); margin-bottom: 20px; }

  .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 20px; margin-bottom: 28px; }
  .stat-card {
    background: white; border-radius: var(--radius);
    padding: 24px; box-shadow: var(--shadow-sm);
    border: 1px solid var(--grey-100);
    display: flex; align-items: flex-start; justify-content: space-between;
    transition: transform 0.2s, box-shadow 0.2s;
  }
  .stat-card:hover { transform: translateY(-2px); box-shadow: var(--shadow); }
  .stat-label { font-size: 13px; font-weight: 600; color: var(--grey-500); text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 8px; }
  .stat-value { font-size: 32px; font-weight: 700; color: var(--grey-900); font-family: 'Space Mono', monospace; }
  .stat-change { font-size: 12px; color: var(--green); font-weight: 600; margin-top: 4px; }
  .stat-icon {
    width: 48px; height: 48px; border-radius: 12px;
    display: flex; align-items: center; justify-content: center;
    font-size: 22px;
  }

  /* TABLES */
  .table-wrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; }
  th { font-size: 12px; font-weight: 700; color: var(--grey-500); text-transform: uppercase; letter-spacing: 0.5px; padding: 12px 16px; border-bottom: 2px solid var(--grey-100); text-align: left; }
  td { padding: 14px 16px; border-bottom: 1px solid var(--grey-100); font-size: 14px; color: var(--grey-700); }
  tr:last-child td { border-bottom: none; }
  tr:hover td { background: var(--grey-50); }

  /* BADGES */
  .badge { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border-radius: 20px; font-size: 12px; font-weight: 700; }
  .badge-green { background: var(--green-light); color: #065F46; }
  .badge-orange { background: var(--orange-light); color: #92400E; }
  .badge-red { background: var(--red-light); color: #991B1B; }
  .badge-grey { background: var(--grey-100); color: var(--grey-700); }
  .badge-blue { background: #EFF6FF; color: var(--navy); }

  /* PROGRESS */
  .progress-wrap { margin-top: 8px; }
  .progress-track { height: 8px; background: var(--grey-100); border-radius: 4px; overflow: hidden; }
  .progress-bar { height: 100%; border-radius: 4px; transition: width 0.5s ease; }
  .progress-label { display: flex; justify-content: space-between; font-size: 12px; color: var(--grey-500); margin-bottom: 6px; }

  /* LOAD METER */
  .load-meter-wrap {
    display: flex; flex-direction: column; align-items: center; padding: 40px 20px;
  }
  .load-meter-circle {
    position: relative; width: 220px; height: 220px;
  }
  .load-meter-svg { width: 100%; height: 100%; transform: rotate(-90deg); }
  .load-meter-text {
    position: absolute; inset: 0; display: flex; flex-direction: column;
    align-items: center; justify-content: center;
  }
  .load-meter-pct { font-size: 48px; font-weight: 700; font-family: 'Space Mono', monospace; }
  .load-meter-label { font-size: 13px; color: var(--grey-500); font-weight: 500; margin-top: 4px; }

  /* ALERT */
  .alert {
    display: flex; align-items: flex-start; gap: 12px;
    padding: 16px 20px; border-radius: var(--radius-sm);
    margin-bottom: 20px; animation: fadeIn 0.3s ease;
  }
  .alert-red { background: var(--red-light); border: 1px solid #FECACA; color: #991B1B; }
  .alert-orange { background: var(--orange-light); border: 1px solid #FDE68A; color: #92400E; }
  .alert-green { background: var(--green-light); border: 1px solid #A7F3D0; color: #065F46; }
  .alert-icon { font-size: 20px; }
  .alert-title { font-weight: 700; font-size: 14px; }
  .alert-msg { font-size: 13px; margin-top: 2px; opacity: 0.9; }

  /* CHART */
  .mini-chart { display: flex; align-items: flex-end; gap: 8px; height: 80px; padding-top: 8px; }
  .mini-bar-wrap { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .mini-bar-track { flex: 1; display: flex; align-items: flex-end; width: 100%; }
  .mini-bar { width: 100%; border-radius: 4px 4px 0 0; transition: height 0.5s ease; min-height: 4px; }
  .mini-label { font-size: 10px; color: var(--grey-500); font-weight: 600; }

  /* FORMS */
  .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
  .form-error { color: var(--red); font-size: 12px; margin-top: 4px; font-weight: 600; }
  .overload-block {
    background: var(--red-light); border: 2px solid var(--red);
    border-radius: var(--radius-sm); padding: 16px; margin-top: 16px;
    animation: shake 0.4s ease;
  }

  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20% { transform: translateX(-8px); }
    40% { transform: translateX(8px); }
    60% { transform: translateX(-4px); }
    80% { transform: translateX(4px); }
  }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-4px); }
    to { opacity: 1; transform: translateY(0); }
  }

  /* GRID LAYOUTS */
  .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
  .grid-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; }
  .mb-20 { margin-bottom: 20px; }
  .mb-28 { margin-bottom: 28px; }
  .flex { display: flex; }
  .flex-between { display: flex; justify-content: space-between; align-items: center; }
  .gap-12 { gap: 12px; }
  .gap-8 { gap: 8px; }
  .mt-auto { margin-top: auto; }

  /* DRIVER TRIP */
  .trip-btn-wrap { display: flex; gap: 16px; margin-top: 24px; justify-content: center; }
  .trip-btn {
    display: flex; flex-direction: column; align-items: center; gap: 8px;
    padding: 20px 32px; border-radius: var(--radius); border: none; cursor: pointer;
    font-family: 'DM Sans', sans-serif; font-weight: 700; font-size: 15px;
    transition: all 0.2s;
  }
  .trip-btn-icon { font-size: 28px; }
  .trip-btn:disabled { opacity: 0.3; cursor: not-allowed; transform: none !important; }
  .trip-btn.start { background: var(--green); color: white; }
  .trip-btn.start:not(:disabled):hover { background: #059669; transform: translateY(-2px); box-shadow: 0 8px 24px rgba(16,185,129,0.3); }
  .trip-btn.end { background: var(--grey-200); color: var(--grey-700); }
  .trip-btn.end:not(:disabled):hover { background: var(--grey-300); }
  .trip-btn.emergency { background: var(--red); color: white; }
  .trip-btn.emergency:hover { background: #DC2626; transform: translateY(-2px); }

  /* COMPLIANCE RING */
  .compliance-ring { position: relative; width: 120px; height: 120px; }
  .compliance-pct { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .compliance-num { font-size: 26px; font-weight: 700; font-family: 'Space Mono', monospace; color: var(--navy); }
  .compliance-sub { font-size: 10px; color: var(--grey-500); font-weight: 600; }

  /* MOBILE */
  @media (max-width: 768px) {
    .sidebar { transform: translateX(-100%); }
    .sidebar.open { transform: translateX(0); }
    .main { margin-left: 0; }
    .page-content { padding: 16px; }
    .stats-grid { grid-template-columns: 1fr 1fr; }
    .grid-2, .grid-3, .form-row { grid-template-columns: 1fr; }
    .topbar { padding: 12px 16px; }
  }

  .mobile-toggle {
    display: none; background: none; border: none; cursor: pointer;
    font-size: 22px; color: var(--grey-700); padding: 4px;
  }
  @media (max-width: 768px) { .mobile-toggle { display: flex; } }

  .overlay {
    display: none; position: fixed; inset: 0; background: rgba(0,0,0,0.5); z-index: 90;
  }
  .overlay.open { display: block; }

  /* TRUCK STATUS CARD */
  .truck-card {
    background: white; border-radius: var(--radius); padding: 20px;
    box-shadow: var(--shadow-sm); border: 1px solid var(--grey-100);
    transition: all 0.2s;
  }
  .truck-card:hover { box-shadow: var(--shadow); }
  .truck-id { font-size: 18px; font-weight: 700; font-family: 'Space Mono', monospace; color: var(--navy); }
  .truck-info { font-size: 13px; color: var(--grey-500); margin-top: 2px; }

  /* MODAL */
  .modal-backdrop {
    position: fixed; inset: 0; background: rgba(0,0,0,0.5);
    display: flex; align-items: center; justify-content: center; z-index: 200; padding: 24px;
  }
  .modal {
    background: white; border-radius: 16px; padding: 32px;
    width: 100%; max-width: 520px; box-shadow: 0 24px 80px rgba(0,0,0,0.2);
    animation: fadeIn 0.2s ease;
  }
  .modal-title { font-size: 20px; font-weight: 700; color: var(--grey-900); margin-bottom: 24px; }
  .modal-footer { display: flex; gap: 12px; justify-content: flex-end; margin-top: 24px; }
`;

// ─── COMPONENTS ───────────────────────────────────────────────────────────────

function Style() {
  return <style dangerouslySetInnerHTML={{ __html: globalStyle }} />;
}

function LoadBar({ load, maxCapacity }) {
  const p = Math.min(pct(load, maxCapacity), 100);
  const color = p > 100 ? "#EF4444" : p >= 90 ? "#F59E0B" : "#10B981";
  return (
    <div className="progress-wrap">
      <div className="progress-label">
        <span>{load.toLocaleString()} kg</span>
        <span>{pct(load, maxCapacity)}% of {maxCapacity.toLocaleString()} kg</span>
      </div>
      <div className="progress-track">
        <div className="progress-bar" style={{ width: `${p}%`, background: color }} />
      </div>
    </div>
  );
}

function StatusBadge({ load, maxCapacity }) {
  const s = loadStatus(load, maxCapacity);
  const cls = s.label === "OVERLOAD" ? "badge-red" : s.label === "NEAR LIMIT" ? "badge-orange" : "badge-green";
  return <span className={`badge ${cls}`}>● {s.label}</span>;
}

// ─── LOAD METER ───────────────────────────────────────────────────────────────
function LoadMeter({ load, maxCapacity }) {
  const p = Math.min(pct(load, maxCapacity), 100);
  const r = 90; const circ = 2 * Math.PI * r;
  const offset = circ - (p / 100) * circ;
  const color = p >= 100 ? "#EF4444" : p >= 90 ? "#F59E0B" : "#10B981";
  const s = loadStatus(load, maxCapacity);
  return (
    <div className="load-meter-wrap">
      <div className="load-meter-circle">
        <svg className="load-meter-svg" viewBox="0 0 200 200">
          <circle cx="100" cy="100" r={r} fill="none" stroke="#E2E8F0" strokeWidth="16" />
          <circle cx="100" cy="100" r={r} fill="none" stroke={color} strokeWidth="16"
            strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
            style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.3s" }} />
        </svg>
        <div className="load-meter-text">
          <span className="load-meter-pct" style={{ color }}>{p}%</span>
          <span className="load-meter-label">{s.label}</span>
        </div>
      </div>
      <div style={{ textAlign: "center", marginTop: 20 }}>
        <div style={{ fontSize: 28, fontWeight: 700, fontFamily: "'Space Mono',monospace", color: "#0F172A" }}>
          {load.toLocaleString()} <span style={{ fontSize: 16, color: "#64748B" }}>kg</span>
        </div>
        <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>
          of {maxCapacity.toLocaleString()} kg max capacity
        </div>
        <div style={{ fontSize: 13, color: "#64748B", marginTop: 2 }}>
          {(maxCapacity - load).toLocaleString()} kg remaining
        </div>
      </div>
    </div>
  );
}

// ─── MINI CHART ───────────────────────────────────────────────────────────────
function WeeklyChart() {
  const max = Math.max(...WEEKLY_DATA.map(d => d.loads));
  return (
    <div>
      <div className="mini-chart">
        {WEEKLY_DATA.map(d => (
          <div key={d.day} className="mini-bar-wrap">
            <div className="mini-bar-track">
              <div className="mini-bar" style={{ height: `${(d.loads / max) * 100}%`, background: "#2563EB" }} />
            </div>
            <span className="mini-label">{d.day}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#64748B" }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: "#2563EB" }} /> Total Loads
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#64748B" }}>
          <div style={{ width: 10, height: 10, borderRadius: 2, background: "#EF4444" }} /> Violations
        </div>
      </div>
    </div>
  );
}

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handle = () => {
    const user = MOCK_USERS.find(u => u.email === form.email && u.password === form.password);
    if (!user) { setError("Invalid credentials. Try quick login below."); return; }
    onLogin(user);
  };

  const quick = (role) => {
    const user = MOCK_USERS.find(u => u.role === role);
    onLogin(user);
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-logo">
          <div className="login-logo-icon">SL</div>
          <div>
            <div className="login-logo-text">SmartLoad</div>
            <div className="login-logo-sub">Load Safety System</div>
          </div>
        </div>
        <div className="login-title">Sign in</div>
        <div className="login-sub">Access your role-based dashboard</div>

        {error && (
          <div className="alert alert-red" style={{ marginBottom: 16 }}>
            <span className="alert-icon">⚠️</span>
            <div><div className="alert-title">{error}</div></div>
          </div>
        )}

        <div className="form-group">
          <label className="form-label">Email Address</label>
          <input className="form-input" type="email" placeholder="Enter email" value={form.email} onChange={e => set("email", e.target.value)} />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input className="form-input" type="password" placeholder="Enter password" value={form.password} onChange={e => set("password", e.target.value)}
            onKeyDown={e => e.key === "Enter" && handle()} />
        </div>
        <button className="btn btn-primary btn-full" onClick={handle}>Sign In →</button>

        <div className="quick-logins">
          <div className="quick-logins-label">Quick Access (Demo)</div>
          <div className="quick-login-btns">
            <button className="quick-btn" onClick={() => quick("admin")}>👤 Admin</button>
            <button className="quick-btn" onClick={() => quick("shipper")}>📦 Shipper</button>
            <button className="quick-btn" onClick={() => quick("driver")}>🚛 Driver</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const NAV = {
  admin: [
    { icon: "📊", label: "Overview", id: "overview" },
    { icon: "🚛", label: "Truck Management", id: "trucks" },
    { icon: "🚫", label: "Overload Log", id: "violations" },
    { icon: "📦", label: "Shipper Management", id: "shippers" },
    { icon: "⚙️", label: "System Rules", id: "rules" },
  ],
  shipper: [
    { icon: "📊", label: "Dashboard", id: "overview" },
    { icon: "➕", label: "Book Shipment", id: "book" },
    { icon: "📍", label: "Tracking", id: "tracking" },
    { icon: "📋", label: "History", id: "history" },
  ],
  driver: [
    { icon: "🏠", label: "My Dashboard", id: "overview" },
    { icon: "⚖️", label: "Load Monitor", id: "monitor" },
    { icon: "🛣️", label: "Trip Controls", id: "trip" },
    { icon: "📋", label: "Load History", id: "history" },
  ],
};

function Sidebar({ user, active, onNav, onLogout, open }) {
  const initials = user.name.split(" ").map(n => n[0]).join("");
  const roleColor = { admin: "#7C3AED", shipper: "#2563EB", driver: "#10B981" }[user.role];
  return (
    <aside className={`sidebar${open ? " open" : ""}`}>
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">SL</div>
        <div>
          <div className="sidebar-logo-text">SmartLoad</div>
          <div className="sidebar-logo-sub">v2.0 Enterprise</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {(NAV[user.role] || []).map(n => (
          <button key={n.id} className={`nav-item${active === n.id ? " active" : ""}`} onClick={() => onNav(n.id)}>
            <span className="nav-icon">{n.icon}</span> {n.label}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar" style={{ background: roleColor }}>{initials}</div>
          <div>
            <div className="user-name">{user.name}</div>
            <div className="user-role">{user.role}</div>
          </div>
        </div>
        <button className="logout-btn" onClick={onLogout}>← Sign Out</button>
      </div>
    </aside>
  );
}

// ─── ADMIN PAGES ──────────────────────────────────────────────────────────────
function AdminOverview() {
  const safeCount = MOCK_TRUCKS.filter(t => pct(t.currentLoad, t.maxCapacity) < 90).length;
  const compliance = Math.round((safeCount / MOCK_TRUCKS.length) * 100);
  return (
    <div>
      <div className="stats-grid">
        {[
          { label: "Total Trucks", value: MOCK_TRUCKS.length, icon: "🚛", bg: "#EFF6FF", change: "+2 this month" },
          { label: "Active Trucks", value: MOCK_TRUCKS.filter(t => t.status === "active").length, icon: "✅", bg: "#F0FDF4", change: "3 on route" },
          { label: "Overload Attempts", value: MOCK_VIOLATIONS.length, icon: "🚫", bg: "#FEF2F2", change: "Blocked today: 1" },
          { label: "Safety Compliance", value: `${compliance}%`, icon: "🛡️", bg: "#F0FDF4", change: "Target: 100%" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-change">{s.change}</div>
            </div>
            <div className="stat-icon" style={{ background: s.bg, fontSize: 24 }}>{s.icon}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-20">
        <div className="card">
          <div className="card-title">Weekly Load Analytics</div>
          <div className="card-sub">Loads processed vs violations blocked</div>
          <WeeklyChart />
        </div>
        <div className="card">
          <div className="card-title">Fleet Status Overview</div>
          <div className="card-sub">Real-time load status per truck</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {MOCK_TRUCKS.map(t => (
              <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ fontFamily: "'Space Mono',monospace", fontSize: 13, fontWeight: 700, color: "#1E3A8A", minWidth: 80 }}>{t.id}</div>
                <div style={{ flex: 1 }}>
                  <LoadBar load={t.currentLoad} maxCapacity={t.maxCapacity} />
                </div>
                <StatusBadge load={t.currentLoad} maxCapacity={t.maxCapacity} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminTrucks({ trucks, setTrucks }) {
  const [showModal, setShowModal] = useState(false);
  const [editTruck, setEditTruck] = useState(null);
  const [form, setForm] = useState({ id: "", driver: "", maxCapacity: "", plate: "" });

  const openAdd = () => { setEditTruck(null); setForm({ id: "", driver: "", maxCapacity: "", plate: "" }); setShowModal(true); };
  const openEdit = (t) => { setEditTruck(t); setForm({ id: t.id, driver: t.driver, maxCapacity: t.maxCapacity, plate: t.plate }); setShowModal(true); };
  const save = () => {
    if (editTruck) {
      setTrucks(trucks.map(t => t.id === editTruck.id ? { ...t, driver: form.driver, maxCapacity: Number(form.maxCapacity), plate: form.plate } : t));
    } else {
      setTrucks([...trucks, { id: form.id, driver: form.driver, maxCapacity: Number(form.maxCapacity), currentLoad: 0, status: "idle", plate: form.plate }]);
    }
    setShowModal(false);
  };
  const del = (id) => setTrucks(trucks.filter(t => t.id !== id));

  return (
    <div>
      <div className="flex-between mb-20">
        <div>
          <div className="card-title" style={{ fontSize: 20 }}>Truck Management</div>
          <div style={{ fontSize: 13, color: "#64748B" }}>Manage fleet and capacity settings</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Truck</button>
      </div>

      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Truck ID</th><th>Plate</th><th>Driver</th><th>Max Capacity</th><th>Current Load</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {trucks.map(t => (
                <tr key={t.id}>
                  <td><span style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, color: "#1E3A8A" }}>{t.id}</span></td>
                  <td>{t.plate}</td>
                  <td>{t.driver}</td>
                  <td>{t.maxCapacity.toLocaleString()} kg</td>
                  <td>
                    <div style={{ minWidth: 160 }}>
                      <LoadBar load={t.currentLoad} maxCapacity={t.maxCapacity} />
                    </div>
                  </td>
                  <td><StatusBadge load={t.currentLoad} maxCapacity={t.maxCapacity} /></td>
                  <td>
                    <div style={{ display: "flex", gap: 8 }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(t)}>Edit</button>
                      <button className="btn btn-danger btn-sm" onClick={() => del(t.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-title">{editTruck ? "Edit Truck" : "Add New Truck"}</div>
            {!editTruck && (
              <div className="form-group">
                <label className="form-label">Truck ID</label>
                <input className="form-input" placeholder="e.g. TRK-005" value={form.id} onChange={e => setForm(f => ({ ...f, id: e.target.value }))} />
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Plate Number</label>
              <input className="form-input" placeholder="e.g. KA-05-IJ-7890" value={form.plate} onChange={e => setForm(f => ({ ...f, plate: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Assigned Driver</label>
              <input className="form-input" placeholder="Driver name" value={form.driver} onChange={e => setForm(f => ({ ...f, driver: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Max Capacity (kg)</label>
              <input className="form-input" type="number" placeholder="e.g. 20000" value={form.maxCapacity} onChange={e => setForm(f => ({ ...f, maxCapacity: e.target.value }))} />
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={save}>Save Truck</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function AdminViolations() {
  return (
    <div>
      <div className="mb-20">
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>Overload Enforcement Log</div>
        <div style={{ fontSize: 13, color: "#64748B" }}>All blocked overload attempts — audit trail</div>
      </div>
      <div className="alert alert-red">
        <span className="alert-icon">🚫</span>
        <div>
          <div className="alert-title">Strict Zero-Tolerance Policy Active</div>
          <div className="alert-msg">All overload attempts are automatically blocked and logged. No exceptions permitted.</div>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>#</th><th>Truck ID</th><th>Driver</th><th>Attempted Load</th><th>Max Capacity</th><th>Excess</th><th>Timestamp</th><th>Action</th></tr>
            </thead>
            <tbody>
              {MOCK_VIOLATIONS.map(v => (
                <tr key={v.id}>
                  <td style={{ color: "#64748B", fontSize: 13 }}>{v.id}</td>
                  <td><span style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, color: "#1E3A8A" }}>{v.truckId}</span></td>
                  <td>{v.driver}</td>
                  <td><span style={{ color: "#EF4444", fontWeight: 700 }}>{v.attempted.toLocaleString()} kg</span></td>
                  <td>{v.maxCapacity.toLocaleString()} kg</td>
                  <td><span className="badge badge-red">+{(v.attempted - v.maxCapacity).toLocaleString()} kg</span></td>
                  <td style={{ fontSize: 12, color: "#64748B" }}>{v.time}</td>
                  <td><span className="badge badge-red">🚫 {v.action}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminShippers() {
  const [shippers, setShippers] = useState(MOCK_SHIPPERS);
  const toggle = (id) => setShippers(s => s.map(sh => sh.id === id ? { ...sh, status: sh.status === "active" ? "inactive" : "active" } : sh));
  return (
    <div>
      <div className="mb-20">
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>Shipper Management</div>
        <div style={{ fontSize: 13, color: "#64748B" }}>Manage registered shipper accounts</div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Name</th><th>Email</th><th>Company</th><th>Shipments</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {shippers.map(s => (
                <tr key={s.id}>
                  <td style={{ fontWeight: 600 }}>{s.name}</td>
                  <td style={{ fontSize: 13, color: "#64748B" }}>{s.email}</td>
                  <td>{s.company}</td>
                  <td><span className="badge badge-blue">{s.shipments}</span></td>
                  <td><span className={`badge ${s.status === "active" ? "badge-green" : "badge-grey"}`}>{s.status}</span></td>
                  <td>
                    <button className={`btn btn-sm ${s.status === "active" ? "btn-warning" : "btn-success"}`} onClick={() => toggle(s.id)}>
                      {s.status === "active" ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminRules() {
  const [threshold, setThreshold] = useState(90);
  return (
    <div>
      <div className="mb-20">
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>System Rules & Configuration</div>
        <div style={{ fontSize: 13, color: "#64748B" }}>Configure safety thresholds and policies</div>
      </div>
      <div className="grid-2">
        <div className="card">
          <div className="card-title">Overload Tolerance</div>
          <div className="card-sub">Percentage allowed above max capacity</div>
          <div style={{ display: "flex", alignItems: "center", gap: 16, padding: "20px 0" }}>
            <div style={{ fontSize: 48, fontWeight: 700, fontFamily: "'Space Mono',monospace", color: "#EF4444" }}>0%</div>
            <div>
              <span className="badge badge-red">LOCKED — Zero Tolerance</span>
              <div style={{ fontSize: 13, color: "#64748B", marginTop: 8, maxWidth: 200 }}>
                Overload tolerance is hardcoded at 0%. This cannot be changed per safety policy.
              </div>
            </div>
          </div>
          <div className="alert alert-red" style={{ marginBottom: 0 }}>
            <span className="alert-icon">🔒</span>
            <div className="alert-msg">Overloading is strictly prohibited. System will block all overload attempts.</div>
          </div>
        </div>

        <div className="card">
          <div className="card-title">Near-Limit Alert Threshold</div>
          <div className="card-sub">Warn drivers when load exceeds this percentage</div>
          <div style={{ padding: "16px 0" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 16 }}>
              <span style={{ fontSize: 36, fontWeight: 700, fontFamily: "'Space Mono',monospace", color: "#F59E0B" }}>{threshold}%</span>
              <span className="badge badge-orange">Warning Threshold</span>
            </div>
            <input type="range" min="75" max="95" value={threshold} onChange={e => setThreshold(Number(e.target.value))}
              style={{ width: "100%", accentColor: "#F59E0B" }} />
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#64748B", marginTop: 4 }}>
              <span>75%</span><span>95%</span>
            </div>
          </div>
          <button className="btn btn-primary btn-sm">Save Threshold</button>
        </div>
      </div>
    </div>
  );
}

// ─── SHIPPER PAGES ────────────────────────────────────────────────────────────
function ShipperOverview() {
  const active = MOCK_SHIPMENTS.filter(s => s.status === "In Transit").length;
  const nearLimit = MOCK_SHIPMENTS.filter(s => s.status === "Near Limit").length;
  return (
    <div>
      <div className="stats-grid">
        {[
          { label: "Active Shipments", value: active, icon: "🚛", bg: "#EFF6FF" },
          { label: "Delivered", value: MOCK_SHIPMENTS.filter(s => s.status === "Delivered").length, icon: "✅", bg: "#F0FDF4" },
          { label: "Pending", value: 2, icon: "⏳", bg: "#FEF3C7" },
          { label: "Safety Alerts", value: nearLimit, icon: "⚠️", bg: "#FEF2F2" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value">{s.value}</div>
            </div>
            <div className="stat-icon" style={{ background: s.bg, fontSize: 22 }}>{s.icon}</div>
          </div>
        ))}
      </div>
      <div className="card">
        <div className="card-title">Active Shipments</div>
        <div className="card-sub">Current load status for all your shipments</div>
        {MOCK_SHIPMENTS.filter(s => s.status !== "Delivered").map(s => {
          const truck = MOCK_TRUCKS.find(t => t.id === s.truck);
          return (
            <div key={s.id} style={{ padding: "16px 0", borderBottom: "1px solid #F1F5F9" }}>
              <div className="flex-between" style={{ marginBottom: 8 }}>
                <div>
                  <span style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, color: "#1E3A8A", fontSize: 13 }}>{s.id}</span>
                  <span style={{ margin: "0 8px", color: "#CBD5E1" }}>·</span>
                  <span style={{ fontSize: 13, color: "#64748B" }}>{s.from} → {s.to}</span>
                </div>
                {truck && <StatusBadge load={truck.currentLoad} maxCapacity={truck.maxCapacity} />}
              </div>
              {truck && <LoadBar load={truck.currentLoad} maxCapacity={truck.maxCapacity} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ShipperBook({ trucks }) {
  const [form, setForm] = useState({ from: "", to: "", cargo: "", weight: "", truck: "", date: "" });
  const [submitted, setSubmitted] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const selectedTruck = trucks.find(t => t.id === form.truck);
  const wt = Number(form.weight);
  const isOverload = selectedTruck && wt > 0 && wt > selectedTruck.maxCapacity;
  const isNearLimit = selectedTruck && wt > 0 && wt >= selectedTruck.maxCapacity * 0.9 && !isOverload;
  const canSubmit = form.from && form.to && form.cargo && wt > 0 && form.truck && form.date && !isOverload;

  if (submitted) return (
    <div>
      <div className="alert alert-green" style={{ padding: 24 }}>
        <span style={{ fontSize: 32 }}>✅</span>
        <div>
          <div className="alert-title" style={{ fontSize: 18 }}>Shipment Booked Successfully!</div>
          <div className="alert-msg">Your shipment has been confirmed and assigned to {form.truck}. Load validated: {wt.toLocaleString()} kg — Safe.</div>
        </div>
      </div>
      <button className="btn btn-primary" onClick={() => { setSubmitted(false); setForm({ from: "", to: "", cargo: "", weight: "", truck: "", date: "" }); }}>
        Book Another Shipment
      </button>
    </div>
  );

  return (
    <div>
      <div className="mb-20">
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>Book New Shipment</div>
        <div style={{ fontSize: 13, color: "#64748B" }}>All loads are validated against truck capacity before confirmation</div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Shipment Details</div>
          <div className="card-sub">Enter cargo and route information</div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Pickup Location</label>
              <input className="form-input" placeholder="e.g. Mumbai" value={form.from} onChange={e => set("from", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Delivery Location</label>
              <input className="form-input" placeholder="e.g. Delhi" value={form.to} onChange={e => set("to", e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Cargo Type</label>
            <select className="form-input form-select" value={form.cargo} onChange={e => set("cargo", e.target.value)}>
              <option value="">Select cargo type</option>
              {["Electronics", "Textiles", "Auto Parts", "Food & Beverage", "Machinery", "Chemicals", "Raw Materials"].map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Estimated Weight (kg)</label>
              <input className="form-input" type="number" placeholder="e.g. 15000" value={form.weight} onChange={e => set("weight", e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Preferred Date</label>
              <input className="form-input" type="date" value={form.date} onChange={e => set("date", e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Assign Truck</label>
            <select className="form-input form-select" value={form.truck} onChange={e => set("truck", e.target.value)}>
              <option value="">Select available truck</option>
              {trucks.filter(t => t.status === "active" || t.status === "idle").map(t => (
                <option key={t.id} value={t.id}>{t.id} — {t.driver} (Max: {t.maxCapacity.toLocaleString()} kg)</option>
              ))}
            </select>
          </div>

          {isOverload && (
            <div className="overload-block">
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#991B1B" }}>
                <span style={{ fontSize: 20 }}>🚫</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>Overloading Not Permitted</div>
                  <div style={{ fontSize: 13, marginTop: 4 }}>
                    Entered weight ({wt.toLocaleString()} kg) exceeds max capacity ({selectedTruck.maxCapacity.toLocaleString()} kg) by {(wt - selectedTruck.maxCapacity).toLocaleString()} kg.
                    Please reduce cargo weight or select a larger truck.
                  </div>
                </div>
              </div>
            </div>
          )}

          {isNearLimit && (
            <div className="alert alert-orange">
              <span className="alert-icon">⚠️</span>
              <div>
                <div className="alert-title">Near Capacity Warning</div>
                <div className="alert-msg">Load is at {Math.round((wt / selectedTruck.maxCapacity) * 100)}% of truck capacity. Allowed but monitor carefully.</div>
              </div>
            </div>
          )}

          <button className="btn btn-primary btn-full" disabled={!canSubmit} onClick={() => setSubmitted(true)}>
            {isOverload ? "🚫 Booking Blocked — Reduce Weight" : "✅ Confirm Shipment"}
          </button>
        </div>

        <div className="card">
          <div className="card-title">Capacity Validator</div>
          <div className="card-sub">Live weight check against selected truck</div>
          {selectedTruck ? (
            <div>
              <div style={{ background: "#F8FAFC", borderRadius: 10, padding: 20, marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: "#64748B", marginBottom: 4 }}>Selected Truck</div>
                <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Mono',monospace", color: "#1E3A8A" }}>{selectedTruck.id}</div>
                <div style={{ fontSize: 13, color: "#64748B" }}>{selectedTruck.driver} · {selectedTruck.plate}</div>
              </div>
              <div style={{ display: "flex", gap: 16, marginBottom: 16 }}>
                <div style={{ flex: 1, background: "#F0FDF4", borderRadius: 8, padding: 16, textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Max Capacity</div>
                  <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "'Space Mono',monospace", color: "#10B981" }}>{selectedTruck.maxCapacity.toLocaleString()}<span style={{ fontSize: 12 }}> kg</span></div>
                </div>
                <div style={{ flex: 1, background: isOverload ? "#FEF2F2" : "#EFF6FF", borderRadius: 8, padding: 16, textAlign: "center" }}>
                  <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>Your Cargo</div>
                  <div style={{ fontSize: 22, fontWeight: 700, fontFamily: "'Space Mono',monospace", color: isOverload ? "#EF4444" : "#2563EB" }}>{wt > 0 ? wt.toLocaleString() : "—"}<span style={{ fontSize: 12 }}>{wt > 0 ? " kg" : ""}</span></div>
                </div>
              </div>
              {wt > 0 && (
                <div>
                  <LoadBar load={wt} maxCapacity={selectedTruck.maxCapacity} />
                  <div style={{ marginTop: 12, textAlign: "center" }}>
                    <StatusBadge load={wt} maxCapacity={selectedTruck.maxCapacity} />
                  </div>
                </div>
              )}
              {!wt && <div style={{ textAlign: "center", color: "#CBD5E1", fontSize: 32, padding: 24 }}>⚖️</div>}
            </div>
          ) : (
            <div style={{ textAlign: "center", color: "#CBD5E1", fontSize: 48, padding: 40 }}>🚛</div>
          )}
        </div>
      </div>
    </div>
  );
}

function ShipperTracking({ trucks }) {
  return (
    <div>
      <div className="mb-20">
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>Live Shipment Tracking</div>
        <div style={{ fontSize: 13, color: "#64748B" }}>Real-time load status and truck positions</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        {MOCK_SHIPMENTS.map(s => {
          const truck = trucks.find(t => t.id === s.truck);
          return (
            <div key={s.id} className="card">
              <div className="flex-between" style={{ marginBottom: 16 }}>
                <div>
                  <span style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, color: "#1E3A8A" }}>{s.id}</span>
                  <span style={{ margin: "0 10px", color: "#CBD5E1" }}>→</span>
                  <span style={{ fontWeight: 600 }}>{s.from} to {s.to}</span>
                  <span style={{ margin: "0 10px", color: "#CBD5E1" }}>·</span>
                  <span style={{ color: "#64748B", fontSize: 13 }}>{s.cargo}</span>
                </div>
                <span className={`badge ${s.status === "Delivered" ? "badge-green" : s.status === "Near Limit" ? "badge-orange" : "badge-blue"}`}>
                  {s.status}
                </span>
              </div>
              {truck && (
                <div>
                  <div style={{ display: "flex", gap: 16, marginBottom: 12 }}>
                    <div style={{ fontSize: 13, color: "#64748B" }}>🚛 {truck.id} — {truck.driver}</div>
                    <div style={{ fontSize: 13, color: "#64748B" }}>📅 {s.date}</div>
                  </div>
                  <LoadBar load={truck.currentLoad} maxCapacity={truck.maxCapacity} />
                  {pct(truck.currentLoad, truck.maxCapacity) >= 90 && s.status !== "Delivered" && (
                    <div className="alert alert-orange" style={{ marginTop: 12, marginBottom: 0 }}>
                      <span className="alert-icon">⚠️</span>
                      <div className="alert-msg">This truck is operating near its weight limit. Monitor closely.</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ShipperHistory() {
  return (
    <div>
      <div className="mb-20">
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>Shipment History</div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Shipment ID</th><th>Route</th><th>Cargo</th><th>Weight</th><th>Truck</th><th>Date</th><th>Safety</th><th>Status</th></tr>
            </thead>
            <tbody>
              {MOCK_SHIPMENTS.map(s => {
                const truck = MOCK_TRUCKS.find(t => t.id === s.truck);
                return (
                  <tr key={s.id}>
                    <td><span style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, color: "#1E3A8A" }}>{s.id}</span></td>
                    <td style={{ fontSize: 13 }}>{s.from} → {s.to}</td>
                    <td>{s.cargo}</td>
                    <td>{s.weight.toLocaleString()} kg</td>
                    <td>{s.truck}</td>
                    <td style={{ fontSize: 12, color: "#64748B" }}>{s.date}</td>
                    <td>{truck && <StatusBadge load={truck.currentLoad} maxCapacity={truck.maxCapacity} />}</td>
                    <td><span className={`badge ${s.status === "Delivered" ? "badge-green" : "badge-blue"}`}>{s.status}</span></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── DRIVER PAGES ─────────────────────────────────────────────────────────────
const DRIVER_TRUCK = MOCK_TRUCKS[0]; // Sam Rivera's truck

function DriverOverview() {
  const t = DRIVER_TRUCK;
  const p = pct(t.currentLoad, t.maxCapacity);
  const s = loadStatus(t.currentLoad, t.maxCapacity);
  return (
    <div>
      <div className="stats-grid" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
        {[
          { label: "Assigned Truck", value: t.id, icon: "🚛", bg: "#EFF6FF" },
          { label: "Max Capacity", value: `${(t.maxCapacity / 1000).toFixed(0)}t`, icon: "⚖️", bg: "#F0FDF4" },
          { label: "Load %", value: `${p}%`, icon: p >= 90 ? "⚠️" : "✅", bg: p >= 90 ? "#FEF3C7" : "#F0FDF4" },
        ].map(s => (
          <div key={s.label} className="stat-card">
            <div>
              <div className="stat-label">{s.label}</div>
              <div className="stat-value" style={{ fontSize: 26 }}>{s.value}</div>
            </div>
            <div className="stat-icon" style={{ background: s.bg }}>{s.icon}</div>
          </div>
        ))}
      </div>

      {p >= 90 && (
        <div className="alert alert-orange mb-20">
          <span className="alert-icon">⚠️</span>
          <div>
            <div className="alert-title">Near Capacity Warning</div>
            <div className="alert-msg">Your current load ({t.currentLoad.toLocaleString()} kg) is at {p}% of max capacity. Drive carefully.</div>
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="card" style={{ textAlign: "center" }}>
          <div className="card-title" style={{ textAlign: "left" }}>Current Load Status</div>
          <LoadMeter load={t.currentLoad} maxCapacity={t.maxCapacity} />
        </div>
        <div className="card">
          <div className="card-title">Truck Details</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 16 }}>
            {[
              { label: "Truck ID", value: t.id },
              { label: "License Plate", value: t.plate },
              { label: "Max Capacity", value: `${t.maxCapacity.toLocaleString()} kg` },
              { label: "Current Load", value: `${t.currentLoad.toLocaleString()} kg` },
              { label: "Remaining", value: `${(t.maxCapacity - t.currentLoad).toLocaleString()} kg` },
              { label: "Status", value: <StatusBadge load={t.currentLoad} maxCapacity={t.maxCapacity} /> },
            ].map(r => (
              <div key={r.label} className="flex-between" style={{ paddingBottom: 12, borderBottom: "1px solid #F1F5F9" }}>
                <span style={{ fontSize: 13, color: "#64748B", fontWeight: 500 }}>{r.label}</span>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{r.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function DriverMonitor() {
  const [load, setLoad] = useState(DRIVER_TRUCK.currentLoad);
  const max = DRIVER_TRUCK.maxCapacity;
  const p = pct(load, max);
  const s = loadStatus(load, max);
  const isOverload = load > max;
  return (
    <div>
      <div className="mb-20">
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>Real-Time Load Monitor</div>
        <div style={{ fontSize: 13, color: "#64748B" }}>Live weight monitoring with safety enforcement</div>
      </div>

      {isOverload && (
        <div className="alert alert-red">
          <span className="alert-icon">🚫</span>
          <div>
            <div className="alert-title">OVERLOAD DETECTED — Trip Cannot Start</div>
            <div className="alert-msg">Current load ({load.toLocaleString()} kg) exceeds maximum capacity ({max.toLocaleString()} kg) by {(load - max).toLocaleString()} kg. Remove excess cargo immediately.</div>
          </div>
        </div>
      )}

      <div className="grid-2">
        <div className="card" style={{ textAlign: "center" }}>
          <LoadMeter load={load} maxCapacity={max} />
        </div>
        <div className="card">
          <div className="card-title">Simulate Load Change</div>
          <div className="card-sub">Adjust load to test safety enforcement</div>
          <div style={{ margin: "20px 0" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#64748B", marginBottom: 8 }}>
              <span>0 kg</span><span style={{ fontWeight: 700, color: s.color }}>{load.toLocaleString()} kg</span><span>{max.toLocaleString()} kg</span>
            </div>
            <input type="range" min="0" max={Math.round(max * 1.15)} value={load}
              onChange={e => setLoad(Number(e.target.value))}
              style={{ width: "100%", accentColor: s.color }} />
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
            {[
              { label: "Empty", v: 0 },
              { label: "50%", v: Math.round(max * 0.5) },
              { label: "85%", v: Math.round(max * 0.85) },
              { label: "95%", v: Math.round(max * 0.95) },
              { label: "100%", v: max },
              { label: "110%", v: Math.round(max * 1.1) },
            ].map(b => (
              <button key={b.label} className="btn btn-ghost btn-sm" onClick={() => setLoad(b.v)}>{b.label}</button>
            ))}
          </div>

          <div style={{ background: "#F8FAFC", borderRadius: 10, padding: 16 }}>
            <div style={{ display: "flex", gap: 16 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>Status</div>
                <div style={{ marginTop: 4 }}><StatusBadge load={load} maxCapacity={max} /></div>
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase" }}>Remaining</div>
                <div style={{ fontSize: 18, fontWeight: 700, fontFamily: "'Space Mono',monospace", color: isOverload ? "#EF4444" : "#10B981", marginTop: 4 }}>
                  {isOverload ? `-${(load - max).toLocaleString()}` : (max - load).toLocaleString()} kg
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DriverTrip() {
  const [tripStarted, setTripStarted] = useState(false);
  const [alertSent, setAlertSent] = useState(false);
  const t = DRIVER_TRUCK;
  const p = pct(t.currentLoad, t.maxCapacity);
  const canStart = p <= 100;

  return (
    <div>
      <div className="mb-20">
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>Trip Controls</div>
        <div style={{ fontSize: 13, color: "#64748B" }}>Manage your active trip and emergency alerts</div>
      </div>

      {!canStart && (
        <div className="alert alert-red">
          <span className="alert-icon">🚫</span>
          <div>
            <div className="alert-title">Trip Cannot Start</div>
            <div className="alert-msg">Reduce load immediately. Current load exceeds maximum capacity.</div>
          </div>
        </div>
      )}

      {alertSent && (
        <div className="alert alert-red">
          <span className="alert-icon">🚨</span>
          <div>
            <div className="alert-title">Emergency Alert Sent</div>
            <div className="alert-msg">Your emergency has been reported to the admin and dispatch team.</div>
          </div>
        </div>
      )}

      <div className="card" style={{ textAlign: "center" }}>
        <div style={{ padding: "24px 0" }}>
          <div style={{ fontSize: 13, color: "#64748B", marginBottom: 4 }}>Current Load Status</div>
          <LoadBar load={t.currentLoad} maxCapacity={t.maxCapacity} />
          <div style={{ marginTop: 12 }}><StatusBadge load={t.currentLoad} maxCapacity={t.maxCapacity} /></div>
        </div>

        <div className="trip-btn-wrap">
          <button className={`trip-btn start`} disabled={!canStart || tripStarted} onClick={() => setTripStarted(true)}>
            <span className="trip-btn-icon">🚀</span>
            {tripStarted ? "Trip Active" : "Start Trip"}
          </button>
          <button className="trip-btn end" disabled={!tripStarted} onClick={() => setTripStarted(false)}>
            <span className="trip-btn-icon">🏁</span>
            End Trip
          </button>
          <button className="trip-btn emergency" onClick={() => setAlertSent(true)}>
            <span className="trip-btn-icon">🚨</span>
            Emergency
          </button>
        </div>

        {tripStarted && (
          <div style={{ marginTop: 20, background: "#F0FDF4", borderRadius: 10, padding: 16, border: "1px solid #A7F3D0" }}>
            <div style={{ color: "#065F46", fontWeight: 700 }}>✅ Trip In Progress</div>
            <div style={{ fontSize: 13, color: "#047857", marginTop: 4 }}>Drive safely. Load is within permitted limits.</div>
          </div>
        )}

        {!canStart && (
          <div style={{ marginTop: 16, background: "#FEF2F2", borderRadius: 10, padding: 16, border: "1px solid #FECACA" }}>
            <div style={{ color: "#991B1B", fontWeight: 700 }}>🚫 Trip Cannot Start</div>
            <div style={{ fontSize: 13, color: "#B91C1C", marginTop: 4 }}>Reduce load immediately. Overloading is prohibited.</div>
          </div>
        )}
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <div className="card-title">Trip Info</div>
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginTop: 16 }}>
          {[
            { icon: "📍", label: "From", value: "Mumbai Depot" },
            { icon: "🏁", label: "To", value: "Delhi Hub" },
            { icon: "📅", label: "Date", value: "Feb 22, 2025" },
            { icon: "🚛", label: "Truck", value: t.id },
          ].map(r => (
            <div key={r.label} style={{ flex: "1 1 120px", background: "#F8FAFC", borderRadius: 8, padding: 14 }}>
              <div style={{ fontSize: 20 }}>{r.icon}</div>
              <div style={{ fontSize: 11, color: "#64748B", fontWeight: 600, textTransform: "uppercase", marginTop: 8 }}>{r.label}</div>
              <div style={{ fontSize: 14, fontWeight: 700, marginTop: 4 }}>{r.value}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DriverHistory() {
  const history = [
    { id: "TR-2241", from: "Pune", to: "Hyderabad", load: 19000, max: 20000, date: "2025-02-20", status: "Completed" },
    { id: "TR-2198", from: "Mumbai", to: "Nagpur", load: 15000, max: 20000, date: "2025-02-18", status: "Completed" },
    { id: "TR-2180", from: "Bangalore", to: "Chennai", load: 18000, max: 20000, date: "2025-02-15", status: "Completed" },
    { id: "TR-2134", from: "Delhi", to: "Jaipur", load: 12000, max: 20000, date: "2025-02-12", status: "Completed" },
  ];
  return (
    <div>
      <div className="mb-20">
        <div style={{ fontSize: 20, fontWeight: 700, color: "#0F172A" }}>Load History</div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>Trip ID</th><th>Route</th><th>Load</th><th>Load %</th><th>Date</th><th>Safety</th></tr>
            </thead>
            <tbody>
              {history.map(h => (
                <tr key={h.id}>
                  <td><span style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, color: "#1E3A8A", fontSize: 13 }}>{h.id}</span></td>
                  <td>{h.from} → {h.to}</td>
                  <td>{h.load.toLocaleString()} kg</td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ width: 60, height: 6, background: "#E2E8F0", borderRadius: 3 }}>
                        <div style={{ width: `${pct(h.load, h.max)}%`, height: "100%", background: pct(h.load, h.max) >= 90 ? "#F59E0B" : "#10B981", borderRadius: 3 }} />
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>{pct(h.load, h.max)}%</span>
                    </div>
                  </td>
                  <td style={{ fontSize: 12, color: "#64748B" }}>{h.date}</td>
                  <td><StatusBadge load={h.load} maxCapacity={h.max} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
const PAGE_TITLES = {
  overview: { admin: "Command Center", shipper: "Shipper Overview", driver: "My Dashboard" },
  trucks: "Truck Management",
  violations: "Overload Enforcement Log",
  shippers: "Shipper Management",
  rules: "System Rules",
  book: "Book Shipment",
  tracking: "Live Tracking",
  history: "History",
  monitor: "Load Monitor",
  trip: "Trip Controls",
};

export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [trucks, setTrucks] = useState(MOCK_TRUCKS);

  const logout = () => { setUser(null); setPage("overview"); };
  const nav = (p) => { setPage(p); setSidebarOpen(false); };

  if (!user) return (<><Style /><LoginPage onLogin={setUser} /></>);

  const title = typeof PAGE_TITLES[page] === "object" ? PAGE_TITLES[page][user.role] : PAGE_TITLES[page];

  const renderPage = () => {
    if (user.role === "admin") {
      if (page === "overview") return <AdminOverview />;
      if (page === "trucks") return <AdminTrucks trucks={trucks} setTrucks={setTrucks} />;
      if (page === "violations") return <AdminViolations />;
      if (page === "shippers") return <AdminShippers />;
      if (page === "rules") return <AdminRules />;
    }
    if (user.role === "shipper") {
      if (page === "overview") return <ShipperOverview />;
      if (page === "book") return <ShipperBook trucks={trucks} />;
      if (page === "tracking") return <ShipperTracking trucks={trucks} />;
      if (page === "history") return <ShipperHistory />;
    }
    if (user.role === "driver") {
      if (page === "overview") return <DriverOverview />;
      if (page === "monitor") return <DriverMonitor />;
      if (page === "trip") return <DriverTrip />;
      if (page === "history") return <DriverHistory />;
    }
  };

  return (
    <>
      <Style />
      <div className="layout">
        <div className={`overlay${sidebarOpen ? " open" : ""}`} onClick={() => setSidebarOpen(false)} />
        <Sidebar user={user} active={page} onNav={nav} onLogout={logout} open={sidebarOpen} />
        <main className="main">
          <div className="topbar">
            <div>
              <div className="topbar-title">{title}</div>
              <div className="topbar-sub">{new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</div>
            </div>
            <div className="topbar-right">
              <span className="topbar-badge">🛡️ Safety Active</span>
              <button className="mobile-toggle" onClick={() => setSidebarOpen(!sidebarOpen)}>☰</button>
            </div>
          </div>
          <div className="page-content">
            {renderPage()}
          </div>
        </main>
      </div>
    </>
  );
}
