import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router';
import { useEffect } from 'react';
import Layout from '../components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { MessageSquare, Calendar, ClipboardCheck, Users, Trophy, TrendingUp, Bell, Clock, Activity } from 'lucide-react';
import { motion } from 'motion/react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/');
    }
  }, [user, navigate]);

  if (!user) {
    return null;
  }

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const recentMessages = [
    { id: 1, channel: 'general', user: 'Sarah Johnson', message: 'Has anyone started the assignment?', time: '2m ago', avatar: 'https://i.pravatar.cc/150?img=1' },
    { id: 2, channel: 'cs-101', user: 'Prof. Michael Chen', message: 'Tomorrow\'s lecture is cancelled', time: '15m ago', avatar: 'https://i.pravatar.cc/150?img=12' },
    { id: 3, channel: 'study-group', user: 'Alex Kim', message: 'Meeting at library 5pm?', time: '1h ago', avatar: 'https://i.pravatar.cc/150?img=3' },
  ];

  const upcomingEvents = [
    { id: 1, title: 'Computer Science Lecture', time: 'Today, 2:00 PM', type: 'class', color: 'bg-blue-500' },
    { id: 2, title: 'Photography Club Meeting', time: 'Today, 4:30 PM', type: 'club', color: 'bg-orange-500' },
    { id: 3, title: 'Basketball Practice', time: 'Tomorrow, 6:00 PM', type: 'sport', color: 'bg-red-500' },
    { id: 4, title: 'Database Systems Lab', time: 'Tomorrow, 10:00 AM', type: 'class', color: 'bg-purple-500' },
  ];

  const activityFeed = [
    { id: 1, icon: MessageSquare, text: 'New message in #general', time: '2 minutes ago', color: 'text-blue-500' },
    { id: 2, icon: ClipboardCheck, text: 'Attendance marked for Computer Science', time: '1 hour ago', color: 'text-green-500' },
    { id: 3, icon: Users, text: 'New member joined Photography Club', time: '2 hours ago', color: 'text-orange-500' },
    { id: 4, icon: Trophy, text: 'Basketball meetup scheduled', time: '3 hours ago', color: 'text-red-500' },
    { id: 5, icon: Calendar, text: 'Timetable updated for next week', time: '5 hours ago', color: 'text-purple-500' },
  ];

  const statsCards = [
    { title: 'Attendance', value: '87%', change: '+2% this week', icon: TrendingUp, color: 'text-green-500', gradient: 'from-green-500/20 to-emerald-500/20' },
    { title: 'Messages', value: '12', change: '5 from today', icon: MessageSquare, color: 'text-blue-500', gradient: 'from-blue-500/20 to-cyan-500/20' },
    { title: 'Clubs', value: '4', change: 'Active member', icon: Users, color: 'text-orange-500', gradient: 'from-orange-500/20 to-amber-500/20' },
    { title: 'This Week', value: '18', change: 'Classes', icon: Calendar, color: 'text-purple-500', gradient: 'from-purple-500/20 to-pink-500/20' },
  ];

  return (
    <Layout>
      <div className="h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white overflow-auto">
        {/* Hero Section - Mobile Optimized */}
        <motion.div 
          className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-4 py-6 lg:px-8 lg:py-12 relative overflow-hidden"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          {/* Animated background elements */}
          <div className="absolute inset-0 overflow-hidden">
            <motion.div
              className="absolute -top-1/2 -right-1/4 w-96 h-96 bg-white/10 rounded-full blur-3xl"
              animate={{ 
                scale: [1, 1.2, 1],
                rotate: [0, 90, 0],
              }}
              transition={{ duration: 10, repeat: Infinity }}
            />
            <motion.div
              className="absolute -bottom-1/2 -left-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl"
              animate={{ 
                scale: [1.2, 1, 1.2],
                rotate: [0, -90, 0],
              }}
              transition={{ duration: 8, repeat: Infinity }}
            />
          </div>

          <motion.div 
            className="flex items-center gap-3 lg:gap-4 mb-3 lg:mb-4 relative z-10"
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.95 }}
            >
              <Avatar className="w-14 h-14 lg:w-20 lg:h-20 ring-2 lg:ring-4 ring-white/30 shadow-2xl">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="bg-white text-indigo-600 text-lg lg:text-2xl font-bold">
                  {getInitials(user.name)}
                </AvatarFallback>
              </Avatar>
            </motion.div>
            <div>
              <motion.h1 
                className="text-xl lg:text-4xl font-bold"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                Welcome back, {user.name.split(' ')[0]}!
              </motion.h1>
              <motion.p 
                className="text-indigo-100 mt-1 flex items-center gap-2 text-sm lg:text-base"
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                <Badge variant="secondary" className="bg-white/20 text-white border-0 text-xs backdrop-blur-sm">
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                </Badge>
                <span className="text-xs lg:text-sm hidden sm:inline">Ready to connect and learn?</span>
              </motion.p>
            </div>
          </motion.div>
        </motion.div>

        <div className="px-4 py-4 lg:px-8 lg:py-6">
          {/* Quick Stats - Mobile Optimized */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 lg:gap-4 mb-6 lg:mb-8">
            {statsCards.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.title}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                >
                  <Card className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300">
                    <CardHeader className="flex flex-row items-center justify-between pb-2 p-3 lg:p-6">
                      <CardTitle className="text-xs lg:text-sm font-medium text-gray-400">
                        {stat.title}
                      </CardTitle>
                      <motion.div
                        whileHover={{ scale: 1.2, rotate: 10 }}
                        transition={{ type: "spring", stiffness: 400 }}
                      >
                        <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${stat.gradient} flex items-center justify-center`}>
                          <Icon className={`w-3 h-3 lg:w-4 lg:h-4 ${stat.color}`} />
                        </div>
                      </motion.div>
                    </CardHeader>
                    <CardContent className="p-3 pt-0 lg:p-6 lg:pt-0">
                      <motion.div 
                        className="text-xl lg:text-3xl font-bold text-white"
                        initial={{ scale: 0.5 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: index * 0.1 + 0.2, type: "spring", stiffness: 200 }}
                      >
                        {stat.value}
                      </motion.div>
                      <p className={`text-xs ${stat.color} mt-1`}>{stat.change}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-6">
            {/* Recent Messages - Mobile Optimized */}
            <motion.div 
              className="lg:col-span-2"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm hover:shadow-xl hover:shadow-blue-500/10 transition-all duration-300">
                <CardHeader className="p-4 lg:p-6">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-white flex items-center gap-2 text-base lg:text-lg">
                      <MessageSquare className="w-4 h-4 lg:w-5 lg:h-5" />
                      Recent Messages
                    </CardTitle>
                    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        className="text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10 text-xs lg:text-sm"
                        onClick={() => navigate('/messaging')}
                      >
                        View All
                      </Button>
                    </motion.div>
                  </div>
                </CardHeader>
                <CardContent className="p-4 pt-0 lg:p-6 lg:pt-0">
                  <div className="space-y-3">
                    {recentMessages.map((msg, index) => (
                      <motion.div 
                        key={msg.id}
                        className="flex items-start gap-2 lg:gap-3 p-2 lg:p-3 rounded-lg hover:bg-gray-700/50 cursor-pointer transition-all duration-200"
                        onClick={() => navigate('/messaging')}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                        whileHover={{ x: 4, backgroundColor: 'rgba(99, 102, 241, 0.1)' }}
                      >
                        <motion.div whileHover={{ scale: 1.1 }}>
                          <Avatar className="w-8 h-8 lg:w-10 lg:h-10 flex-shrink-0 ring-2 ring-gray-700">
                            <AvatarImage src={msg.avatar} />
                            <AvatarFallback>{getInitials(msg.user)}</AvatarFallback>
                          </Avatar>
                        </motion.div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="font-semibold text-white text-xs lg:text-sm">{msg.user}</span>
                            <span className="text-xs text-gray-500">in #{msg.channel}</span>
                            <span className="text-xs text-gray-500 ml-auto">{msg.time}</span>
                          </div>
                          <p className="text-xs lg:text-sm text-gray-400 truncate">{msg.message}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Activity Feed - Mobile Optimized */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}
              >
                <Card className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm mt-4 lg:mt-6 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300">
                  <CardHeader className="p-4 lg:p-6">
                    <CardTitle className="text-white flex items-center gap-2 text-base lg:text-lg">
                      <Activity className="w-4 h-4 lg:w-5 lg:h-5" />
                      Recent Activity
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 lg:p-6 lg:pt-0">
                    <div className="space-y-2 lg:space-y-3">
                      {activityFeed.map((activity, index) => {
                        const Icon = activity.icon;
                        return (
                          <motion.div 
                            key={activity.id} 
                            className="flex items-start gap-2 lg:gap-3 p-2 rounded-lg hover:bg-gray-700/30 transition-colors"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.8 + index * 0.05 }}
                            whileHover={{ x: 4 }}
                          >
                            <motion.div 
                              className={`w-7 h-7 lg:w-8 lg:h-8 rounded-full bg-gray-700/50 flex items-center justify-center ${activity.color} flex-shrink-0`}
                              whileHover={{ scale: 1.2, rotate: 10 }}
                            >
                              <Icon className="w-3 h-3 lg:w-4 lg:h-4" />
                            </motion.div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs lg:text-sm text-white">{activity.text}</p>
                              <p className="text-xs text-gray-500 mt-0.5">{activity.time}</p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>

            {/* Upcoming Events - Mobile Optimized */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 }}
            >
              <Card className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm hover:shadow-xl hover:shadow-indigo-500/10 transition-all duration-300">
                <CardHeader className="p-4 lg:p-6">
                  <CardTitle className="text-white flex items-center gap-2 text-base lg:text-lg">
                    <Clock className="w-4 h-4 lg:w-5 lg:h-5" />
                    Upcoming Events
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-4 pt-0 lg:p-6 lg:pt-0">
                  <div className="space-y-2 lg:space-y-3">
                    {upcomingEvents.map((event, index) => (
                      <motion.div 
                        key={event.id} 
                        className="flex items-start gap-2 lg:gap-3 p-2 lg:p-3 rounded-lg hover:bg-gray-700/50 cursor-pointer transition-all duration-200"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 + index * 0.1 }}
                        whileHover={{ x: 4, scale: 1.02 }}
                      >
                        <motion.div 
                          className={`w-2 h-2 ${event.color} rounded-full mt-2 flex-shrink-0`}
                          animate={{ scale: [1, 1.3, 1] }}
                          transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs lg:text-sm font-medium text-white">{event.title}</p>
                          <p className="text-xs text-gray-500 mt-1">{event.time}</p>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button 
                      className="w-full mt-3 lg:mt-4 text-sm bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 border-0" 
                      variant="outline"
                      onClick={() => navigate('/timetable')}
                    >
                      <Calendar className="w-4 h-4 mr-2" />
                      View Full Schedule
                    </Button>
                  </motion.div>
                </CardContent>
              </Card>

              {/* Quick Actions - Mobile Optimized */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 }}
              >
                <Card className="bg-gradient-to-br from-gray-800/80 to-gray-900/80 border-gray-700/50 backdrop-blur-sm mt-4 lg:mt-6 hover:shadow-xl hover:shadow-purple-500/10 transition-all duration-300">
                  <CardHeader className="p-4 lg:p-6">
                    <CardTitle className="text-white text-sm lg:text-base">Quick Actions</CardTitle>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 lg:p-6 lg:pt-0 space-y-2">
                    <motion.div whileHover={{ scale: 1.02, x: 4 }} whileTap={{ scale: 0.98 }}>
                      <Button 
                        className="w-full justify-start text-sm hover:bg-blue-500/10 hover:text-blue-400" 
                        variant="ghost"
                        onClick={() => navigate('/messaging')}
                      >
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Send a Message
                      </Button>
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.02, x: 4 }} whileTap={{ scale: 0.98 }}>
                      <Button 
                        className="w-full justify-start text-sm hover:bg-orange-500/10 hover:text-orange-400" 
                        variant="ghost"
                        onClick={() => navigate('/clubs')}
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Explore Clubs
                      </Button>
                    </motion.div>
                    <motion.div whileHover={{ scale: 1.02, x: 4 }} whileTap={{ scale: 0.98 }}>
                      <Button 
                        className="w-full justify-start text-sm hover:bg-red-500/10 hover:text-red-400" 
                        variant="ghost"
                        onClick={() => navigate('/sports')}
                      >
                        <Trophy className="w-4 h-4 mr-2" />
                        Join Sports
                      </Button>
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </Layout>
  );
}