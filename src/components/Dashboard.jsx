import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Bar } from "react-chartjs-2";
import { 
  User, CreditCard, ShieldCheck, Activity, 
  Mail, Phone, HelpCircle
} from "lucide-react"; 

import {
  Chart as ChartJS, CategoryScale, LinearScale, 
  BarElement, Title, Tooltip, Legend,
} from "chart.js";

import { getPersonalDetails, getAccountDetails, getKYCProfile } from "../services/api";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function CustomerProfile() {
  const { id } = useParams();
  const [personal, setPersonal] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [kyc, setKyc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completion, setCompletion] = useState({ personal: 0, account: 0, kyc: 0, overall: 0 });

  const fetchProfile = async () => {
    try {
      const [p, a, k] = await Promise.all([
        getPersonalDetails(id),
        getAccountDetails(id),
        getKYCProfile(id),
      ]);
      setPersonal(p.data);
      setAccounts(Array.isArray(a.data) ? a.data : a.data ? [a.data] : []);
      setKyc(k.data);
    } catch (err) { 
      console.error("API Error:", err); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => { fetchProfile(); }, [id]);

  useEffect(() => {
    const pC = personal ? 100 : 0;
    const aC = accounts.length > 0 ? 100 : 0;
    const kC = kyc?.status === "Verified" ? 100 : 0;
    const total = Math.round(pC * 0.4 + aC * 0.3 + kC * 0.3);
    setCompletion({ personal: pC, account: aC, kyc: kC, overall: total });
  }, [personal, accounts, kyc]);

  if (loading) return <div style={styles.loader}><span>Loading Dashboard...</span></div>;

  const chartData = {
    labels: ["Personal Info", "Account Details", "KYC Profile"],
    datasets: [{
      label: 'Completion %',
      data: [completion.personal, completion.account, completion.kyc],
      backgroundColor: ["#6366f1", "#f59e0b", "#10b981"],
      borderRadius: 12,
      hoverBackgroundColor: "#1e293b",
      barThickness: 40,
    }],
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        
        {/* WELCOME HERO */}
        <div style={styles.welcomeHero}>
          <div style={styles.heroContent}>
            <div style={styles.avatarLarge}>
              {personal?.firstName ? personal.firstName[0].toUpperCase() : <User size={30}/>}
            </div>
            <div>
              <h1 style={styles.heroTitle}>
                Welcome, {personal?.firstName || 'Guest'}
              </h1>
              <p style={styles.heroSub}></p>
            </div>
          </div>
        </div>

        {/* KPI GRID */}
        <div style={styles.statsGrid}>
          <KpiCard 
            icon={<User size={20} />} 
            label="Customer ID" 
            value={personal?.customerId || '—'} 
            color="#6366f1" 
          />
          <KpiCard 
            icon={<CreditCard size={20} />} 
            label="Account" 
            value={accounts[0]?.accountNumber || 'Not Linked'} 
            color="#f59e0b" 
          />
          <KpiCard 
            icon={<ShieldCheck size={20} />} 
            label="KYC Status" 
            value={kyc?.status || 'NOT STARTED'} 
            isStatus 
            statusType={kyc?.status === "Verified" ? "success" : "warning"} 
            color="#10b981" 
          />
          <KpiCard 
            icon={<Activity size={20} />} 
            label="Account Status" 
            value={accounts[0]?.status || 'INACTIVE'} 
            isStatus 
            statusType={accounts[0]?.status === "ACTIVE" ? "success" : "error"} 
            color="#ef4444" 
          />
        </div>

        {/* MAIN GRID */}
        <div style={styles.mainGrid}>
          <div style={styles.leftCol}>
            <div style={styles.glassCard}>
              <h3 style={styles.cardHeader}>Contact Details</h3>
              <div style={styles.contactItem}>
                <div style={styles.contactIcon}><Mail size={14}/></div>
                <div>
                  <small style={styles.contactLabel}>Email</small>
                  <p style={styles.contactVal}>{personal?.email || 'N/A'}</p>
                </div>
              </div>
              <div style={styles.contactItem}>
                <div style={styles.contactIcon}><Phone size={14}/></div>
                <div>
                  <small style={styles.contactLabel}>Phone</small>
                  <p style={styles.contactVal}>{personal?.phone || 'N/A'}</p>
                </div>
              </div>
            </div>

            <div style={styles.scoreCard}>
              <div style={styles.scoreFlex}>
                <span style={styles.scoreLabel}>Profile Completion</span>
                <span style={styles.scorePercent}>{completion.overall}%</span>
              </div>
              <div style={styles.progressContainer}>
                <div style={{...styles.progressFill, width: `${completion.overall}%`}} />
              </div>
            </div>
          </div>

          <div style={styles.chartCol}>
            <h3 style={styles.cardHeader}>Completion Metrics</h3>
            <div style={{height: '250px', marginTop: '15px'}}>
              <Bar data={chartData} options={chartOptions} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const KpiCard = ({icon, label, value, color, isStatus, statusType}) => {
  const [hover, setHover] = useState(false);
  return (
    <div 
      onMouseEnter={() => setHover(true)} 
      onMouseLeave={() => setHover(false)} 
      style={{
        ...styles.kpiCard, 
        transform: hover ? 'translateY(-3px)' : 'translateY(0)',
        borderColor: hover ? color : '#f1f5f9'
      }}
    >
      <div style={{...styles.kpiIcon, backgroundColor: `${color}15`, color: color}}>{icon}</div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <p style={styles.kpiLabel}>{label}</p>
        {isStatus ? (
          <span style={{...styles.statusBadge, ...styles[statusType]}}>{value}</span>
        ) : (
          <p style={styles.kpiValue}>{value}</p>
        )}
      </div>
    </div>
  );
};

const chartOptions = {
  responsive: true, 
  maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    y: { 
        beginAtZero: true, 
        max: 100, 
        grid: { color: '#f1f5f9' },
        ticks: { color: '#94a3b8', font: { size: 10 } }
    },
    x: { 
        grid: { display: false }, 
        ticks: { font: { size: 11, weight: '600' }, color: '#64748b' } 
    }
  }
};

const styles = {
  page: { 
    backgroundColor: "#f8fafc", 
    minHeight: "100vh", 
    padding: "40px 20px",
    display: "flex",
    justifyContent: "center"
  },
  container: { 
    width: "100%", 
    maxWidth: "1100px",
    margin: "0 auto" 
  },
  welcomeHero: { 
    background: "#1e293b", 
    padding: "30px 40px", 
    borderRadius: "20px", 
    display: "flex", 
    alignItems: "center", 
    marginBottom: "20px", 
    color: "#fff",
    boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)"
  },
  heroContent: { display: "flex", alignItems: "center", gap: "20px" },
  avatarLarge: { width: "64px", height: "64px", backgroundColor: "#69169aff", borderRadius: "16px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px", fontWeight: "bold" },
  heroTitle: { fontSize: "24px", fontWeight: "800", margin: 0 },
  heroSub: { opacity: 0.6, margin: "4px 0 0 0", fontSize: "14px" },

  statsGrid: { 
    display: "grid", 
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
    gap: "15px", 
    marginBottom: "20px" 
  },
  kpiCard: { backgroundColor: "#fff", padding: "18px", borderRadius: "18px", display: "flex", gap: "12px", alignItems: "center", border: "1px solid #f1f5f9", transition: "all 0.3s ease" },
  kpiIcon: { width: "40px", height: "40px", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center" },
  kpiLabel: { fontSize: "10px", color: "#94a3b8", fontWeight: "700", textTransform: "uppercase", margin: 0, letterSpacing: "0.5px" },
  kpiValue: { fontSize: "15px", fontWeight: "800", color: "#1e293b", margin: 0 },

  mainGrid: { display: "flex", gap: "20px", flexWrap: "wrap" },
  leftCol: { flex: "1", minWidth: "300px", display: "flex", flexDirection: "column", gap: "20px" },
  chartCol: { flex: "1.5", minWidth: "350px", backgroundColor: "#fff", padding: "25px", borderRadius: "20px", border: "1px solid #f1f5f9" },
  
  glassCard: { backgroundColor: "#fff", padding: "25px", borderRadius: "20px", border: "1px solid #f1f5f9" },
  cardHeader: { fontSize: "12px", fontWeight: "800", color: "#1e293b", margin: "0 0 20px 0", textTransform: "uppercase", letterSpacing: "1px" },
  
  contactItem: { display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" },
  contactIcon: { backgroundColor: "#f1f5f9", width: "32px", height: "32px", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", color: "#64748b" },
  contactLabel: { display: "block", color: "#94a3b8", fontWeight: "700", fontSize: "10px" },
  contactVal: { fontWeight: "700", color: "#334155", margin: 0, fontSize: "13px" },

  scoreCard: { backgroundColor: "#0f172a", padding: "25px", borderRadius: "20px", color: "#fff", boxShadow: "0 20px 25px -5px rgba(0,0,0,0.1)" },
  scoreFlex: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" },
  scoreLabel: { fontWeight: "600", opacity: 0.7, fontSize: "13px" },
  scorePercent: { fontSize: "28px", fontWeight: "900" },
  progressContainer: { height: "8px", backgroundColor: "rgba(255,255,255,0.1)", borderRadius: "10px", overflow: "hidden" },
  progressFill: { height: "100%", background: "linear-gradient(90deg, #6366f1, #10b981)", borderRadius: "10px", transition: "width 1s ease-in-out" },

  statusBadge: { padding: "4px 10px", borderRadius: "8px", fontSize: "10px", fontWeight: "800" },
  success: { backgroundColor: "#dcfce7", color: "#15803d" },
  warning: { backgroundColor: "#fef3c7", color: "#92400e" },
  error: { backgroundColor: "#fee2e2", color: "#147729ff" },

  loader: { height: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#6366f1", fontWeight: "600" }
};

export default CustomerProfile;