import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router';
import Layout from '../components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { Plus, Trophy, Calendar, MapPin, Users, Clock } from 'lucide-react';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

interface SportsMeetup {
  id: string;
  sport: string;
  date: string;
  time: string;
  location: string;
  maxParticipants: number;
  organizer: string;
  organizerName: string;
  participants: string[];
  createdAt: string;
}

const SPORTS = [
  'Basketball',
  'Football',
  'Cricket',
  'Badminton',
  'Tennis',
  'Volleyball',
  'Table Tennis',
  'Swimming',
  'Running',
  'Yoga',
  'Gym',
  'Other',
];

const SPORT_ICONS: { [key: string]: string } = {
  Basketball: '🏀',
  Football: '⚽',
  Cricket: '🏏',
  Badminton: '🏸',
  Tennis: '🎾',
  Volleyball: '🏐',
  'Table Tennis': '🏓',
  Swimming: '🏊',
  Running: '🏃',
  Yoga: '🧘',
  Gym: '💪',
  Other: '🏆',
};

export default function Sports() {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();
  
  const [meetups, setMeetups] = useState<SportsMeetup[]>([]);
  const [showNewMeetupDialog, setShowNewMeetupDialog] = useState(false);
  
  const [sport, setSport] = useState('Basketball');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');
  const [maxParticipants, setMaxParticipants] = useState('10');

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    
    loadMeetups();
    // Refresh meetups every 5 seconds
    const interval = setInterval(loadMeetups, 5000);
    return () => clearInterval(interval);
  }, [user, navigate]);

  const loadMeetups = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/sports`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        // Sort by date
        const sorted = data.meetups.sort((a: SportsMeetup, b: SportsMeetup) => 
          new Date(a.date + ' ' + a.time).getTime() - new Date(b.date + ' ' + b.time).getTime()
        );
        setMeetups(sorted);
      }
    } catch (error) {
      console.error('Load sports meetups error:', error);
    }
  };

  const createMeetup = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/sports`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            sport,
            date,
            time,
            location,
            maxParticipants: parseInt(maxParticipants),
          }),
        }
      );
      
      if (response.ok) {
        setShowNewMeetupDialog(false);
        setSport('Basketball');
        setDate('');
        setTime('');
        setLocation('');
        setMaxParticipants('10');
        loadMeetups();
      }
    } catch (error) {
      console.error('Create meetup error:', error);
    }
  };

  const joinMeetup = async (meetupId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/sports/${meetupId}/join`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      
      const data = await response.json();
      if (response.ok) {
        loadMeetups();
      } else {
        alert(data.error || 'Failed to join meetup');
      }
    } catch (error) {
      console.error('Join meetup error:', error);
    }
  };

  const isParticipant = (meetup: SportsMeetup) => {
    return meetup.participants.includes(user?.id || '');
  };

  const isFull = (meetup: SportsMeetup) => {
    return meetup.participants.length >= meetup.maxParticipants;
  };

  const isPast = (meetup: SportsMeetup) => {
    const meetupDate = new Date(meetup.date + ' ' + meetup.time);
    return meetupDate < new Date();
  };

  const upcomingMeetups = meetups.filter((m) => !isPast(m));
  const pastMeetups = meetups.filter((m) => isPast(m));

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Sports Meetups</h1>
            <p className="text-gray-600 mt-1">Find and join sports activities</p>
          </div>
          
          <Dialog open={showNewMeetupDialog} onOpenChange={setShowNewMeetupDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Meetup
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Sports Meetup</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Sport</Label>
                  <Select value={sport} onValueChange={setSport}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {SPORTS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {SPORT_ICONS[s]} {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Date</Label>
                    <Input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Time</Label>
                    <Input
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <Label>Location</Label>
                  <Input
                    placeholder="e.g., University Stadium"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Max Participants</Label>
                  <Input
                    type="number"
                    min="2"
                    value={maxParticipants}
                    onChange={(e) => setMaxParticipants(e.target.value)}
                  />
                </div>
                <Button onClick={createMeetup} className="w-full">
                  Create Meetup
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Upcoming Meetups
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-indigo-600">
                {upcomingMeetups.length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Your Participations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {meetups.filter(isParticipant).length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">
                Most Popular Sport
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                {SPORTS.reduce((max, sport) => 
                  upcomingMeetups.filter(m => m.sport === sport).length > 
                  upcomingMeetups.filter(m => m.sport === max).length ? sport : max
                , SPORTS[0])}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Upcoming Meetups */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Upcoming Meetups</h2>
          {upcomingMeetups.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center text-gray-500">
                <Trophy className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                <p>No upcoming meetups yet.</p>
                <p className="text-sm mt-2">Create one to get started!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingMeetups.map((meetup) => (
                <Card 
                  key={meetup.id} 
                  className={`hover:shadow-lg transition-shadow ${
                    isParticipant(meetup) ? 'border-indigo-500 border-2' : ''
                  }`}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-3xl">{SPORT_ICONS[meetup.sport]}</span>
                          <CardTitle className="text-lg">{meetup.sport}</CardTitle>
                        </div>
                        {isParticipant(meetup) && (
                          <Badge className="bg-indigo-100 text-indigo-800">
                            Participating
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(meetup.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4" />
                        <span>{meetup.time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4" />
                        <span>{meetup.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Users className="w-4 h-4" />
                        <span>
                          {meetup.participants.length} / {meetup.maxParticipants} participants
                        </span>
                      </div>
                      <div className="pt-2 border-t">
                        <p className="text-xs text-gray-500">
                          Organized by <span className="font-semibold">{meetup.organizerName}</span>
                        </p>
                      </div>
                      {!isParticipant(meetup) && (
                        <Button
                          className="w-full"
                          onClick={() => joinMeetup(meetup.id)}
                          disabled={isFull(meetup)}
                        >
                          {isFull(meetup) ? 'Full' : 'Join Meetup'}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Past Meetups */}
        {pastMeetups.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Past Meetups</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {pastMeetups.map((meetup) => (
                <Card key={meetup.id} className="opacity-60">
                  <CardHeader>
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{SPORT_ICONS[meetup.sport]}</span>
                      <CardTitle className="text-lg">{meetup.sport}</CardTitle>
                    </div>
                    <Badge className="w-fit bg-gray-100 text-gray-800">Completed</Badge>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        <span>{new Date(meetup.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        <span>{meetup.participants.length} participants</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}