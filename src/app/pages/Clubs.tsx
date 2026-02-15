import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router';
import Layout from '../components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Badge } from '../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Plus, Users, Calendar, MapPin } from 'lucide-react';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';

interface Club {
  id: string;
  name: string;
  description: string;
  category: string;
  createdByName: string;
  members: string[];
  createdAt: string;
}

interface Activity {
  id: string;
  clubId: string;
  title: string;
  description: string;
  date: string;
  location: string;
  createdByName: string;
}

const CLUB_CATEGORIES = ['Academic', 'Sports', 'Arts', 'Technology', 'Social', 'Other'];

export default function Clubs() {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();
  
  const [clubs, setClubs] = useState<Club[]>([]);
  const [selectedClub, setSelectedClub] = useState<string | null>(null);
  const [activities, setActivities] = useState<Activity[]>([]);
  
  const [showNewClubDialog, setShowNewClubDialog] = useState(false);
  const [showNewActivityDialog, setShowNewActivityDialog] = useState(false);
  
  const [clubName, setClubName] = useState('');
  const [clubDescription, setClubDescription] = useState('');
  const [clubCategory, setClubCategory] = useState('Academic');
  
  const [activityTitle, setActivityTitle] = useState('');
  const [activityDescription, setActivityDescription] = useState('');
  const [activityDate, setActivityDate] = useState('');
  const [activityLocation, setActivityLocation] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    
    loadClubs();
  }, [user, navigate]);

  useEffect(() => {
    if (selectedClub) {
      loadActivities();
    }
  }, [selectedClub]);

  const loadClubs = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/clubs`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setClubs(data.clubs);
      }
    } catch (error) {
      console.error('Load clubs error:', error);
    }
  };

  const loadActivities = async () => {
    if (!selectedClub) return;
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/clubs/${selectedClub}/activities`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setActivities(data.activities);
      }
    } catch (error) {
      console.error('Load activities error:', error);
    }
  };

  const createClub = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/clubs`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            name: clubName,
            description: clubDescription,
            category: clubCategory,
          }),
        }
      );
      
      if (response.ok) {
        setShowNewClubDialog(false);
        setClubName('');
        setClubDescription('');
        setClubCategory('Academic');
        loadClubs();
      }
    } catch (error) {
      console.error('Create club error:', error);
    }
  };

  const joinClub = async (clubId: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/clubs/${clubId}/join`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      
      if (response.ok) {
        loadClubs();
      }
    } catch (error) {
      console.error('Join club error:', error);
    }
  };

  const createActivity = async () => {
    if (!selectedClub) return;
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/clubs/${selectedClub}/activities`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            title: activityTitle,
            description: activityDescription,
            date: activityDate,
            location: activityLocation,
          }),
        }
      );
      
      if (response.ok) {
        setShowNewActivityDialog(false);
        setActivityTitle('');
        setActivityDescription('');
        setActivityDate('');
        setActivityLocation('');
        loadActivities();
      }
    } catch (error) {
      console.error('Create activity error:', error);
    }
  };

  const isMember = (club: Club) => {
    return club.members.includes(user?.id || '');
  };

  return (
    <Layout>
      <div className="p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Clubs</h1>
            <p className="text-gray-600 mt-1">Discover and join student clubs</p>
          </div>
          
          <Dialog open={showNewClubDialog} onOpenChange={setShowNewClubDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create Club
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Club</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Club Name</Label>
                  <Input
                    placeholder="e.g., Photography Club"
                    value={clubName}
                    onChange={(e) => setClubName(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Tell us about your club..."
                    value={clubDescription}
                    onChange={(e) => setClubDescription(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Select value={clubCategory} onValueChange={setClubCategory}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {CLUB_CATEGORIES.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={createClub} className="w-full">
                  Create Club
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList>
            <TabsTrigger value="all">All Clubs</TabsTrigger>
            <TabsTrigger value="my">My Clubs</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clubs.map((club) => (
                <Card key={club.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{club.name}</CardTitle>
                        <Badge className="mt-2">{club.category}</Badge>
                      </div>
                      <Users className="w-5 h-5 text-gray-400" />
                    </div>
                    <CardDescription className="mt-2">{club.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Members</span>
                        <span className="font-semibold">{club.members.length}</span>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Founded by</span>
                        <span className="font-semibold">{club.createdByName}</span>
                      </div>
                      <div className="flex gap-2">
                        {isMember(club) ? (
                          <>
                            <Button
                              variant="outline"
                              className="flex-1"
                              onClick={() => setSelectedClub(club.id)}
                            >
                              View Activities
                            </Button>
                            <Badge className="self-center bg-green-100 text-green-800">
                              Member
                            </Badge>
                          </>
                        ) : (
                          <Button
                            className="w-full"
                            onClick={() => joinClub(club.id)}
                          >
                            Join Club
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="my" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {clubs.filter(isMember).map((club) => (
                <Card key={club.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg">{club.name}</CardTitle>
                    <Badge className="mt-2 w-fit">{club.category}</Badge>
                    <CardDescription className="mt-2">{club.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button
                      className="w-full"
                      onClick={() => setSelectedClub(club.id)}
                    >
                      View Activities
                    </Button>
                  </CardContent>
                </Card>
              ))}
              {clubs.filter(isMember).length === 0 && (
                <div className="col-span-full text-center py-12 text-gray-500">
                  <p>You haven't joined any clubs yet.</p>
                  <p className="text-sm mt-2">Join clubs to see them here!</p>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Activities Dialog */}
        <Dialog open={!!selectedClub} onOpenChange={() => setSelectedClub(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {clubs.find((c) => c.id === selectedClub)?.name} - Activities
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <Dialog open={showNewActivityDialog} onOpenChange={setShowNewActivityDialog}>
                <DialogTrigger asChild>
                  <Button className="w-full">
                    <Plus className="w-4 h-4 mr-2" />
                    Create Activity
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Activity</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label>Activity Title</Label>
                      <Input
                        placeholder="e.g., Photography Walk"
                        value={activityTitle}
                        onChange={(e) => setActivityTitle(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Description</Label>
                      <Textarea
                        placeholder="Describe the activity..."
                        value={activityDescription}
                        onChange={(e) => setActivityDescription(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Date & Time</Label>
                      <Input
                        type="datetime-local"
                        value={activityDate}
                        onChange={(e) => setActivityDate(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>Location</Label>
                      <Input
                        placeholder="e.g., Campus Garden"
                        value={activityLocation}
                        onChange={(e) => setActivityLocation(e.target.value)}
                      />
                    </div>
                    <Button onClick={createActivity} className="w-full">
                      Create Activity
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {activities.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">
                    No activities yet. Create one to get started!
                  </p>
                ) : (
                  activities.map((activity) => (
                    <Card key={activity.id}>
                      <CardHeader>
                        <CardTitle className="text-base">{activity.title}</CardTitle>
                        <CardDescription>{activity.description}</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center gap-2 text-gray-600">
                            <Calendar className="w-4 h-4" />
                            <span>{new Date(activity.date).toLocaleString()}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-600">
                            <MapPin className="w-4 h-4" />
                            <span>{activity.location}</span>
                          </div>
                          <p className="text-xs text-gray-500">
                            Created by {activity.createdByName}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}