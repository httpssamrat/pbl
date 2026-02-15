import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { Plus, Clock, MapPin } from 'lucide-react';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

interface ClassEntry {
  id: string;
  courseName: string;
  day: string;
  startTime: string;
  endTime: string;
  room: string;
  facultyName?: string;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const DAY_COLORS: { [key: string]: string } = {
  Monday: 'bg-blue-100 text-blue-800 border-blue-300',
  Tuesday: 'bg-green-100 text-green-800 border-green-300',
  Wednesday: 'bg-purple-100 text-purple-800 border-purple-300',
  Thursday: 'bg-orange-100 text-orange-800 border-orange-300',
  Friday: 'bg-pink-100 text-pink-800 border-pink-300',
  Saturday: 'bg-indigo-100 text-indigo-800 border-indigo-300',
};

export default function Timetable() {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();
  
  const [classes, setClasses] = useState<ClassEntry[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  
  const [courseName, setCourseName] = useState('');
  const [day, setDay] = useState('Monday');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [room, setRoom] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    
    loadTimetable();
  }, [user, navigate]);

  const loadTimetable = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/timetable`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setClasses(data.classes);
      }
    } catch (error) {
      console.error('Load timetable error:', error);
    }
  };

  const addClass = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/timetable`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            courseName,
            day,
            startTime,
            endTime,
            room,
            students: [], // In a real app, you'd select students
          }),
        }
      );
      
      if (response.ok) {
        setShowAddDialog(false);
        setCourseName('');
        setDay('Monday');
        setStartTime('');
        setEndTime('');
        setRoom('');
        loadTimetable();
      }
    } catch (error) {
      console.error('Add class error:', error);
    }
  };

  const getClassesForDay = (dayName: string) => {
    return classes
      .filter((c) => c.day === dayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Timetable</h1>
            <p className="text-gray-600 mt-1">
              {user?.role === 'student' ? 'View your class schedule' : 'Manage class schedules'}
            </p>
          </div>
          
          {(user?.role === 'faculty' || user?.role === 'moderator') && (
            <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Class
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Class to Timetable</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label>Course Name</Label>
                    <Input
                      placeholder="e.g., Computer Science 101"
                      value={courseName}
                      onChange={(e) => setCourseName(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Day</Label>
                    <Select value={day} onValueChange={setDay}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DAYS.map((d) => (
                          <SelectItem key={d} value={d}>{d}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Start Time</Label>
                      <Input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>End Time</Label>
                      <Input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Room</Label>
                    <Input
                      placeholder="e.g., Room 305, Building A"
                      value={room}
                      onChange={(e) => setRoom(e.target.value)}
                    />
                  </div>
                  <Button onClick={addClass} className="w-full">
                    Add to Timetable
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Weekly Timetable Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {DAYS.map((dayName) => {
            const dayClasses = getClassesForDay(dayName);
            return (
              <Card key={dayName} className="overflow-hidden">
                <CardHeader className={`${DAY_COLORS[dayName]} border-b`}>
                  <CardTitle className="text-lg">{dayName}</CardTitle>
                </CardHeader>
                <CardContent className="p-4">
                  {dayClasses.length === 0 ? (
                    <p className="text-sm text-gray-500 text-center py-8">
                      No classes scheduled
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {dayClasses.map((classEntry) => (
                        <div
                          key={classEntry.id}
                          className="p-3 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                        >
                          <h4 className="font-semibold text-gray-900 mb-2">
                            {classEntry.courseName}
                          </h4>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <Clock className="w-4 h-4" />
                              <span>
                                {classEntry.startTime} - {classEntry.endTime}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600">
                              <MapPin className="w-4 h-4" />
                              <span>{classEntry.room}</span>
                            </div>
                            {classEntry.facultyName && (
                              <p className="text-xs text-gray-500 mt-1">
                                {classEntry.facultyName}
                              </p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Summary */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Weekly Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">Total Classes</p>
                <p className="text-2xl font-bold text-indigo-600">{classes.length}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Classes per Day</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {classes.length > 0 ? (classes.length / DAYS.filter(d => getClassesForDay(d).length > 0).length).toFixed(1) : '0'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Busiest Day</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {DAYS.reduce((max, day) => 
                    getClassesForDay(day).length > getClassesForDay(max).length ? day : max
                  , DAYS[0])}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Free Days</p>
                <p className="text-2xl font-bold text-indigo-600">
                  {DAYS.filter(d => getClassesForDay(d).length === 0).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}