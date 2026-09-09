import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export default function ProgressChart({ data }) {
  const chartData = data.internal1.map((item, i) => ({
    subject: item.subject.length > 10 ? item.subject.substring(0, 10) + '...' : item.subject,
    'Internal 1': data.internal1[i].marks,
    'Internal 2': data.internal2[i].marks,
    'Internal 3': data.internal3[i].marks,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="subject" fontSize={12} />
        <YAxis domain={[0, 50]} />
        <Tooltip />
        <Legend />
        <Bar dataKey="Internal 1" fill="#1565c0" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Internal 2" fill="#7c4dff" radius={[4, 4, 0, 0]} />
        <Bar dataKey="Internal 3" fill="#4caf50" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
