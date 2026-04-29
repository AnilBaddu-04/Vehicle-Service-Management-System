import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getRevenueStats } from '../api';

const Dashboard = () => {
  const [stats, setStats] = useState({ daily: [], monthly: [], yearly: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await getRevenueStats();
        // Format dates
        const formattedDaily = data.daily.map(d => ({ date: d.date, revenue: parseFloat(d.revenue) }));
        const formattedMonthly = data.monthly.map(d => ({ date: d.month.substring(0, 7), revenue: parseFloat(d.revenue) }));
        const formattedYearly = data.yearly.map(d => ({ date: d.year.substring(0, 4), revenue: parseFloat(d.revenue) }));
        setStats({ daily: formattedDaily, monthly: formattedMonthly, yearly: formattedYearly });
      } catch (err) {
        console.error("Failed to fetch stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const totalRevenue = stats.yearly.reduce((acc, curr) => acc + curr.revenue, 0);
  const thisMonthRevenue = stats.monthly.length > 0 ? stats.monthly[stats.monthly.length - 1].revenue : 0;
  const todayRevenue = stats.daily.length > 0 ? stats.daily[stats.daily.length - 1].revenue : 0;

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'var(--text-muted)' }}>Loading dashboard data...</div>;
  }

  return (
    <div>
      <div className="page-header">
        <h1>Dashboard Overview</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-title">Total Revenue</div>
          <div className="stat-value">${totalRevenue.toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">This Month</div>
          <div className="stat-value">${thisMonthRevenue.toFixed(2)}</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Today</div>
          <div className="stat-value">${todayRevenue.toFixed(2)}</div>
        </div>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))' }}>
        {/* Monthly Revenue Chart */}
        <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-main)' }}>Monthly Revenue Trend</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {stats.monthly.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.monthly} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="5 5" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                  <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                  <Tooltip 
                    formatter={(value) => [`$${value}`, 'Revenue']}
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: '#f8fafc', backdropFilter: 'blur(8px)' }}
                    itemStyle={{ color: '#818cf8' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#818cf8" 
                    strokeWidth={3}
                    dot={{ fill: '#0f172a', stroke: '#818cf8', strokeWidth: 2, r: 4 }}
                    activeDot={{ fill: '#818cf8', stroke: '#fff', strokeWidth: 2, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: '4rem' }}>No monthly data available.</p>
            )}
          </div>
        </div>

        {/* Daily Revenue Chart */}
        <div className="card" style={{ height: '400px', display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-main)' }}>Daily Revenue (Last 30 Days)</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            {stats.daily.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.daily.slice(-30)} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="5 5" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                  <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                  <Tooltip 
                    formatter={(value) => [`$${value}`, 'Revenue']}
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: '#f8fafc', backdropFilter: 'blur(8px)' }}
                    itemStyle={{ color: '#34d399' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#34d399" 
                    strokeWidth={3}
                    dot={{ fill: '#0f172a', stroke: '#34d399', strokeWidth: 2, r: 4 }}
                    activeDot={{ fill: '#34d399', stroke: '#fff', strokeWidth: 2, r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <p style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: '4rem' }}>No daily data available.</p>
            )}
          </div>
        </div>
      </div>

      <div className="card" style={{ height: '350px', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-main)' }}>Yearly Revenue Breakdown</h3>
        <div style={{ flex: 1, minHeight: 0 }}>
          {stats.yearly.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.yearly} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="5 5" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={{ stroke: 'rgba(255,255,255,0.1)' }} />
                <YAxis stroke="#94a3b8" tick={{ fill: '#94a3b8', fontSize: 12 }} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                <Tooltip 
                  formatter={(value) => [`$${value}`, 'Revenue']}
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.5rem', color: '#f8fafc', backdropFilter: 'blur(8px)' }}
                  itemStyle={{ color: '#f472b6' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#f472b6" 
                  strokeWidth={3}
                  dot={{ fill: '#0f172a', stroke: '#f472b6', strokeWidth: 2, r: 4 }}
                  activeDot={{ fill: '#f472b6', stroke: '#fff', strokeWidth: 2, r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: '4rem' }}>No yearly data available.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
