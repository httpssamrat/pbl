import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { CheckCircle, XCircle, Clock, Plus, TrendingUp, TrendingDown, Calendar as CalendarIcon, BarChart3 } from 'lucide-react';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { motion } from 'motion/react';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface AttendanceRecord {
  id: string;
  studentId: string;
  courseName: string;
  date: string;
  status: 'present' | 'absent' | 'late';
  markedAt: string;
}

interface UserType {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function Attendance() {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();
  
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [showMarkDialog, setShowMarkDialog] = useState(false);
  const [users, setUsers] = useState<UserType[]>([]);
  
  const [selectedStudent, setSelectedStudent] = useState('');
  const [courseName, setCourseName] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [status, setStatus] = useState<'present' | 'absent' | 'late'>('present');

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    
    loadAttendance();
    if (user.role === 'faculty' || user.role === 'moderator') {
      loadUsers();
    }
  }, [user, navigate]);

  const loadAttendance = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/attendance`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setRecords(data.records);
      }
    } catch (error) {
      console.error('Load attendance error:', error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/users`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setUsers(data.users.filter((u: UserType) => u.role === 'student'));
      }
    } catch (error) {
      console.error('Load users error:', error);
    }
  };

  const markAttendance = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/attendance`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            studentId: selectedStudent,
            courseName,
            date,
            status,
          }),
        }
      );
      
      if (response.ok) {
        setShowMarkDialog(false);
        setSelectedStudent('');
        setCourseName('');
        setDate(new Date().toISOString().split('T')[0]);
        setStatus('present');
        loadAttendance();
      }
    } catch (error) {
      console.error('Mark attendance error:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present':
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Present
          </Badge>
        );
      case 'absent':
        return (
          <Badge className="bg-red-100 text-red-800">
            <XCircle className="w-3 h-3 mr-1" />
            Absent
          </Badge>
        );
      case 'late':
        return (
          <Badge className="bg-yellow-100 text-yellow-800">
            <Clock className="w-3 h-3 mr-1" />
            Late
          </Badge>
        );
      default:
        return null;
    }
  };

  const calculateStats = () => {
    const total = records.length;
    const present = records.filter((r) => r.status === 'present').length;
    const absent = records.filter((r) => r.status === 'absent').length;
    const late = records.filter((r) => r.status === 'late').length;
    const percentage = total > 0 ? ((present + late) / total * 100).toFixed(1) : '0';
    
    return { total, present, absent, late, percentage };
  };

  const stats = calculateStats();

  // Prepare data for charts
  const pieChartData = [
    { name: 'Present', value: stats.present, color: '#10b981' },
    { name: 'Absent', value: stats.absent, color: '#ef4444' },
    { name: 'Late', value: stats.late, color: '#f59e0b' },
  ];

  // Group records by date for trend analysis
  const getTrendData = () => {
    const dateMap = new Map<string, { present: number; absent: number; late: number }>();
    
    records.forEach((record) => {
      const dateStr = new Date(record.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!dateMap.has(dateStr)) {
        dateMap.set(dateStr, { present: 0, absent: 0, late: 0 });
      }
      const data = dateMap.get(dateStr)!;
      if (record.status === 'present') data.present++;
      else if (record.status === 'absent') data.absent++;
      else if (record.status === 'late') data.late++;
    });

    return Array.from(dateMap.entries())
      .slice(-14) // Last 14 entries
      .map(([date, counts]) => ({
        date,
        Present: counts.present,
        Absent: counts.absent,
        Late: counts.late,
        Total: counts.present + counts.absent + counts.late,
      }));
  };

  const trendData = getTrendData();

  // Group by course
  const getCourseData = () => {
    const courseMap = new Map<string, { present: number; absent: number; late: number }>();
    
    records.forEach((record) => {
      if (!courseMap.has(record.courseName)) {
        courseMap.set(record.courseName, { present: 0, absent: 0, late: 0 });
      }
      const data = courseMap.get(record.courseName)!;
      if (record.status === 'present') data.present++;
      else if (record.status === 'absent') data.absent++;
      else if (record.status === 'late') data.late++;
    });

    return Array.from(courseMap.entries()).map(([course, counts]) => ({
      course: course.length > 20 ? course.substring(0, 20) + '...' : course,
      Present: counts.present,
      Absent: counts.absent,
      Late: counts.late,
      'Attendance %': ((counts.present + counts.late) / (counts.present + counts.absent + counts.late) * 100).toFixed(0),
    }));
  };

  const courseData = getCourseData();

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="p-4 lg:p-8">
          {/* Header */}
          <motion.div 
            className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <BarChart3 className="w-7 h-7 text-indigo-600" />
                Attendance Analytics
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {user?.role === 'student' ? 'Track your attendance record' : 'Manage student attendance'}
              </p>
            </div>
            
            {(user?.role === 'faculty' || user?.role === 'moderator') && (
              <Dialog open={showMarkDialog} onOpenChange={setShowMarkDialog}>
                <DialogTrigger asChild>
                  <Button className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500">
                    <Plus className="w-4 h-4 mr-2" />
                    Mark Attendance
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-md">
                  <DialogHeader>
                    <DialogTitle>Mark Attendance</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Student</Label>
                      <Select value={selectedStudent} onValueChange={setSelectedStudent}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select student" />
                        </SelectTrigger>
                        <SelectContent>
                          {users.map((u) => (
                            <SelectItem key={u.id} value={u.id}>
                              {u.name} - {u.email}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Course Name</Label>
                      <Input
                        placeholder="e.g., Computer Science 101"
                        value={courseName}
                        onChange={(e) => setCourseName(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Date</Label>
                      <Input
                        type="date"
                        value={date}
                        onChange={(e) => setDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Status</Label>
                      <Select value={status} onValueChange={(val: any) => setStatus(val)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="present">Present</SelectItem>
                          <SelectItem value="absent">Absent</SelectItem>
                          <SelectItem value="late">Late</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button onClick={markAttendance} className="w-full">
                      Mark Attendance
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            )}
          </motion.div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-shadow">
                <CardHeader className="pb-2 p-4 lg:p-6">
                  <CardTitle className="text-xs lg:text-sm font-medium text-blue-700 flex items-center gap-2">
                    <CalendarIcon className="w-4 h-4" />
                    Total Classes
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 lg:p-6 lg:pt-0">
                  <div className="text-2xl lg:text-3xl font-bold text-blue-900">{stats.total}</div>
                  <p className="text-xs text-blue-600 mt-1">All recorded sessions</p>
                </CardContent>
              </Card>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-shadow">
                <CardHeader className="pb-2 p-4 lg:p-6">
                  <CardTitle className="text-xs lg:text-sm font-medium text-green-700 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Present
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 lg:p-6 lg:pt-0">
                  <div className="text-2xl lg:text-3xl font-bold text-green-900">{stats.present}</div>
                  <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                    <TrendingUp className="w-3 h-3" />
                    Great attendance!
                  </p>
                </CardContent>
              </Card>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200 hover:shadow-lg transition-shadow">
                <CardHeader className="pb-2 p-4 lg:p-6">
                  <CardTitle className="text-xs lg:text-sm font-medium text-red-700 flex items-center gap-2">
                    <XCircle className="w-4 h-4" />
                    Absent
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 lg:p-6 lg:pt-0">
                  <div className="text-2xl lg:text-3xl font-bold text-red-900">{stats.absent}</div>
                  <p className="text-xs text-red-600 mt-1 flex items-center gap-1">
                    {stats.absent > 5 ? <TrendingDown className="w-3 h-3" /> : null}
                    {stats.absent > 5 ? 'Needs improvement' : 'Good!'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card className="bg-gradient-to-br from-indigo-50 to-purple-100 border-indigo-200 hover:shadow-lg transition-shadow">
                <CardHeader className="pb-2 p-4 lg:p-6">
                  <CardTitle className="text-xs lg:text-sm font-medium text-indigo-700 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Attendance Rate
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 lg:p-6 lg:pt-0">
                  <div className="text-2xl lg:text-3xl font-bold text-indigo-900">{stats.percentage}%</div>
                  <p className="text-xs text-indigo-600 mt-1">
                    {parseFloat(stats.percentage) >= 75 ? 'Excellent!' : 'Keep it up!'}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Charts and Analytics */}
          <Tabs defaultValue="overview" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3 lg:w-auto">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="trends">Trends</TabsTrigger>
              <TabsTrigger value="records">Records</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Pie Chart */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                >
                  <Card className="hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <CardTitle className="text-base lg:text-lg">Attendance Distribution</CardTitle>
                      <CardDescription>Overall breakdown of your attendance</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieChartData}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={80}
                            fill="#8884d8"
                            dataKey="value"
                          >
                            {pieChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </motion.div>

                {/* Bar Chart by Course */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <Card className="hover:shadow-xl transition-shadow">
                    <CardHeader>
                      <CardTitle className="text-base lg:text-lg">Course-wise Attendance</CardTitle>
                      <CardDescription>Attendance breakdown by course</CardDescription>
                    </CardHeader>
                    <CardContent className="h-[300px]">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={courseData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="course" angle={-45} textAnchor="end" height={80} />
                          <YAxis />
                          <Tooltip />
                          <Legend />
                          <Bar dataKey="Present" fill="#10b981" />
                          <Bar dataKey="Absent" fill="#ef4444" />
                          <Bar dataKey="Late" fill="#f59e0b" />
                        </BarChart>
                      </ResponsiveContainer>
                    </CardContent>
                  </Card>
                </motion.div>
              </div>
            </TabsContent>

            {/* Trends Tab */}
            <TabsContent value="trends" className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-base lg:text-lg">Attendance Trends</CardTitle>
                    <CardDescription>Track your attendance over time</CardDescription>
                  </CardHeader>
                  <CardContent className="h-[400px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={trendData}>
                        <defs>
                          <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorAbsent" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Area type="monotone" dataKey="Present" stroke="#10b981" fillOpacity={1} fill="url(#colorPresent)" />
                        <Area type="monotone" dataKey="Absent" stroke="#ef4444" fillOpacity={1} fill="url(#colorAbsent)" />
                        <Area type="monotone" dataKey="Late" stroke="#f59e0b" fillOpacity={0.6} fill="#f59e0b" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>

              {/* Line Chart for Attendance Rate */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <Card className="hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-base lg:text-lg">Daily Attendance Pattern</CardTitle>
                    <CardDescription>Number of classes per day</CardDescription>
                  </CardHeader>
                  <CardContent className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="Total" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} />
                        <Line type="monotone" dataKey="Present" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Records Tab */}
            <TabsContent value="records">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card className="hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <CardTitle>Attendance Records</CardTitle>
                    <CardDescription>Complete history of attendance entries</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Course Name</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Marked At</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {records.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={4} className="text-center text-gray-500 py-8">
                                <div className="flex flex-col items-center gap-2">
                                  <CalendarIcon className="w-12 h-12 text-gray-300" />
                                  <p>No attendance records found</p>
                                  <p className="text-sm">Records will appear here once attendance is marked</p>
                                </div>
                              </TableCell>
                            </TableRow>
                          ) : (
                            records.map((record, index) => (
                              <motion.tr
                                key={record.id}
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                className="hover:bg-gray-50"
                              >
                                <TableCell className="font-medium">{record.courseName}</TableCell>
                                <TableCell>{new Date(record.date).toLocaleDateString()}</TableCell>
                                <TableCell>{getStatusBadge(record.status)}</TableCell>
                                <TableCell className="text-sm text-gray-500">
                                  {new Date(record.markedAt).toLocaleString()}
                                </TableCell>
                              </motion.tr>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}