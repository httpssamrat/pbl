import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router';
import Layout from '../components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { ScrollArea } from '../components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '../components/ui/avatar';
import { Badge } from '../components/ui/badge';
import { Hash, Plus, Send, User, MessageCircle, Users as UsersIcon, Search, Smile } from 'lucide-react';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { motion, AnimatePresence } from 'motion/react';

interface Channel {
  id: string;
  name: string;
  description: string;
  isPrivate: boolean;
}

interface Message {
  id: string;
  content: string;
  userName?: string;
  timestamp: string;
  senderId?: string;
  senderName?: string;
}

interface UserType {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function Messaging() {
  const { user, accessToken } = useAuth();
  const navigate = useNavigate();
  
  const [channels, setChannels] = useState<Channel[]>([]);
  const [selectedChannel, setSelectedChannel] = useState<string | null>(null);
  const [channelMessages, setChannelMessages] = useState<Message[]>([]);
  const [messageInput, setMessageInput] = useState('');
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelDescription, setNewChannelDescription] = useState('');
  const [showNewChannelDialog, setShowNewChannelDialog] = useState(false);
  
  const [users, setUsers] = useState<UserType[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [dmMessages, setDmMessages] = useState<Message[]>([]);
  const [dmInput, setDmInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    
    loadChannels();
    loadUsers();
  }, [user, navigate]);

  useEffect(() => {
    if (selectedChannel) {
      loadChannelMessages();
      const interval = setInterval(loadChannelMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedChannel]);

  useEffect(() => {
    if (selectedUser) {
      loadDirectMessages();
      const interval = setInterval(loadDirectMessages, 3000);
      return () => clearInterval(interval);
    }
  }, [selectedUser]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [channelMessages, dmMessages]);

  const loadChannels = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/channels`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setChannels(data.channels);
        if (data.channels.length > 0 && !selectedChannel) {
          setSelectedChannel(data.channels[0].id);
        }
      }
    } catch (error) {
      console.error('Load channels error:', error);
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
        // Filter out current user
        setUsers(data.users.filter((u: UserType) => u.id !== user?.id));
      }
    } catch (error) {
      console.error('Load users error:', error);
    }
  };

  const loadChannelMessages = async () => {
    if (!selectedChannel) return;
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/channels/${selectedChannel}/messages`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setChannelMessages(data.messages);
      }
    } catch (error) {
      console.error('Load messages error:', error);
    }
  };

  const loadDirectMessages = async () => {
    if (!selectedUser) return;
    
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/direct-messages/${selectedUser}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      const data = await response.json();
      if (response.ok) {
        setDmMessages(data.messages);
      }
    } catch (error) {
      console.error('Load direct messages error:', error);
    }
  };

  const createChannel = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/channels`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            name: newChannelName,
            description: newChannelDescription,
            isPrivate: false,
          }),
        }
      );
      
      if (response.ok) {
        setNewChannelName('');
        setNewChannelDescription('');
        setShowNewChannelDialog(false);
        loadChannels();
      }
    } catch (error) {
      console.error('Create channel error:', error);
    }
  };

  const sendMessage = async () => {
    if (!messageInput.trim() || !selectedChannel) return;
    
    setIsTyping(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/channels/${selectedChannel}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ content: messageInput }),
        }
      );
      
      if (response.ok) {
        setMessageInput('');
        loadChannelMessages();
      }
    } catch (error) {
      console.error('Send message error:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const sendDirectMessage = async () => {
    if (!dmInput.trim() || !selectedUser) return;
    
    setIsTyping(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-c711b436/direct-messages/${selectedUser}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ content: dmInput }),
        }
      );
      
      if (response.ok) {
        setDmInput('');
        loadDirectMessages();
      }
    } catch (error) {
      console.error('Send direct message error:', error);
    } finally {
      setIsTyping(false);
    }
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredChannels = channels.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout>
      <div className="h-full flex flex-col bg-gradient-to-br from-gray-50 to-gray-100">
        {/* Header */}
        <motion.div 
          className="p-4 lg:p-6 border-b bg-white shadow-sm"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-3">
            <motion.div 
              className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg"
              whileHover={{ scale: 1.05, rotate: 5 }}
            >
              <MessageCircle className="w-6 h-6 text-white" />
            </motion.div>
            <div>
              <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Messages</h1>
              <p className="text-sm lg:text-base text-gray-600 mt-0.5">Connect with your university community</p>
            </div>
          </div>
        </motion.div>

        <div className="flex-1 flex flex-col overflow-hidden">
          <Tabs defaultValue="channels" className="flex-1 flex flex-col">
            {/* Tab Headers */}
            <div className="px-4 lg:px-6 pt-3 lg:pt-4 border-b bg-white">
              <TabsList className="w-full grid grid-cols-2 h-11">
                <TabsTrigger value="channels" className="text-sm flex items-center gap-2">
                  <Hash className="w-4 h-4" />
                  Channels
                </TabsTrigger>
                <TabsTrigger value="direct" className="text-sm flex items-center gap-2">
                  <UsersIcon className="w-4 h-4" />
                  Direct Messages
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Channels Tab */}
            <TabsContent value="channels" className="flex-1 flex flex-col lg:flex-row overflow-hidden mt-0">
              {/* Channel List - Hidden when channel selected on mobile */}
              <div className={`${selectedChannel ? 'hidden lg:block' : 'block'} w-full lg:w-72 border-r bg-white p-3 lg:p-4`}>
                <div className="flex items-center justify-between mb-3 lg:mb-4">
                  <h3 className="font-semibold text-gray-900 text-sm lg:text-base flex items-center gap-2">
                    <Hash className="w-4 h-4" />
                    Channels
                  </h3>
                  <Dialog open={showNewChannelDialog} onOpenChange={setShowNewChannelDialog}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="ghost" className="h-8 w-8 lg:h-9 lg:w-9 p-0 hover:bg-indigo-50">
                        <Plus className="w-4 h-4 text-indigo-600" />
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="w-[90vw] max-w-md">
                      <DialogHeader>
                        <DialogTitle>Create Channel</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div>
                          <Label className="text-sm">Channel Name</Label>
                          <Input
                            placeholder="general"
                            value={newChannelName}
                            onChange={(e) => setNewChannelName(e.target.value)}
                            className="h-10 text-base mt-1.5"
                          />
                        </div>
                        <div>
                          <Label className="text-sm">Description</Label>
                          <Textarea
                            placeholder="What's this channel about?"
                            value={newChannelDescription}
                            onChange={(e) => setNewChannelDescription(e.target.value)}
                            className="text-base mt-1.5"
                          />
                        </div>
                        <Button onClick={createChannel} className="w-full h-10 bg-gradient-to-r from-indigo-600 to-purple-600">
                          Create Channel
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>

                {/* Search */}
                <div className="mb-3 relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search channels..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-9 text-sm"
                  />
                </div>

                <ScrollArea className="h-[calc(100vh-280px)] lg:h-[calc(100vh-320px)]">
                  <AnimatePresence>
                    {filteredChannels.map((channel, index) => (
                      <motion.button
                        key={channel.id}
                        onClick={() => setSelectedChannel(channel.id)}
                        className={`w-full flex items-center gap-2 px-3 py-2.5 lg:py-2 rounded-lg mb-1 text-left transition-all ${ 
                          selectedChannel === channel.id
                            ? 'bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 shadow-sm'
                            : 'hover:bg-gray-50'
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ x: 4 }}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          selectedChannel === channel.id ? 'bg-indigo-600' : 'bg-gray-200'
                        }`}>
                          <Hash className={`w-4 h-4 ${selectedChannel === channel.id ? 'text-white' : 'text-gray-600'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{channel.name}</p>
                          <p className="text-xs text-gray-500 truncate">{channel.description}</p>
                        </div>
                      </motion.button>
                    ))}
                  </AnimatePresence>
                </ScrollArea>
              </div>

              {/* Chat Area */}
              <div className={`${selectedChannel ? 'flex' : 'hidden lg:flex'} flex-1 flex-col bg-white`}>
                {selectedChannel ? (
                  <>
                    {/* Channel Header with back button on mobile */}
                    <motion.div 
                      className="p-3 lg:p-4 border-b flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-purple-50"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className="lg:hidden h-8 w-8 p-0"
                        onClick={() => setSelectedChannel(null)}
                      >
                        ←
                      </Button>
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                        <Hash className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-sm lg:text-base text-gray-900">
                          {channels.find((c) => c.id === selectedChannel)?.name}
                        </h3>
                        <p className="text-xs text-gray-500">
                          {channels.find((c) => c.id === selectedChannel)?.description}
                        </p>
                      </div>
                    </motion.div>

                    {/* Messages */}
                    <ScrollArea className="flex-1 p-3 lg:p-4 bg-gradient-to-b from-gray-50 to-white">
                      <div className="space-y-3 lg:space-y-4">
                        <AnimatePresence>
                          {channelMessages.map((msg, index) => (
                            <motion.div
                              key={msg.id}
                              className="flex gap-2 lg:gap-3"
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ delay: index * 0.05 }}
                            >
                              <Avatar className="w-8 h-8 ring-2 ring-gray-100">
                                <AvatarFallback className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white text-xs">
                                  {getInitials(msg.userName || 'U')}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-baseline gap-2 flex-wrap">
                                  <span className="font-semibold text-xs lg:text-sm text-gray-900">{msg.userName}</span>
                                  <span className="text-xs text-gray-500">
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                </div>
                                <motion.p 
                                  className="text-sm text-gray-700 mt-1 break-words bg-gray-50 rounded-lg px-3 py-2"
                                  initial={{ scale: 0.95 }}
                                  animate={{ scale: 1 }}
                                >
                                  {msg.content}
                                </motion.p>
                              </div>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                        {isTyping && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex gap-2 items-center text-sm text-gray-500"
                          >
                            <div className="flex gap-1">
                              <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity }} />
                              <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
                              <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
                            </div>
                            <span>Someone is typing...</span>
                          </motion.div>
                        )}
                        <div ref={messagesEndRef} />
                      </div>
                    </ScrollArea>

                    {/* Message Input */}
                    <motion.div 
                      className="p-3 lg:p-4 border-t bg-white"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="flex gap-2">
                        <Input
                          placeholder="Type a message..."
                          value={messageInput}
                          onChange={(e) => setMessageInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                          className="h-10 lg:h-10 text-base flex-1"
                        />
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                          <Button 
                            onClick={sendMessage} 
                            size="sm" 
                            className="h-10 w-10 lg:w-auto lg:px-4 flex-shrink-0 bg-gradient-to-r from-indigo-600 to-purple-600"
                            disabled={!messageInput.trim()}
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                        </motion.div>
                      </div>
                    </motion.div>
                  </>
                ) : (
                  <div className="flex-1 hidden lg:flex items-center justify-center text-gray-500 text-sm bg-gradient-to-br from-gray-50 to-gray-100">
                    <div className="text-center">
                      <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="font-medium">Select a channel to start messaging</p>
                      <p className="text-xs mt-2">Choose from the list on the left</p>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>

            {/* Direct Messages Tab */}
            <TabsContent value="direct" className="flex-1 flex flex-col lg:flex-row overflow-hidden mt-0">
              {/* User List - Hidden when user selected on mobile */}
              <div className={`${selectedUser ? 'hidden lg:block' : 'block'} w-full lg:w-72 border-r bg-white p-3 lg:p-4`}>
                <h3 className="font-semibold text-gray-900 mb-3 lg:mb-4 text-sm lg:text-base">Direct Messages</h3>
                {/* Search */}
                <div className="mb-3 relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 h-9 text-sm"
                  />
                </div>
                <ScrollArea className="h-[calc(100vh-280px)] lg:h-[calc(100vh-320px)]">
                  <AnimatePresence>
                    {filteredUsers.map((u, index) => (
                      <motion.button
                        key={u.id}
                        onClick={() => setSelectedUser(u.id)}
                        className={`w-full flex items-center gap-2 px-3 py-2.5 lg:py-2 rounded-lg mb-1 text-left transition-all ${
                          selectedUser === u.id
                            ? 'bg-gradient-to-r from-indigo-100 to-purple-100 text-indigo-700 shadow-sm'
                            : 'hover:bg-gray-50'
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ x: 4 }}
                      >
                        <Avatar className="w-8 h-8 ring-2 ring-gray-100">
                          <AvatarFallback className="bg-gradient-to-br from-indigo-600 to-purple-600 text-white text-xs">
                            {getInitials(u.name)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{u.name}</p>
                          <p className="text-xs text-gray-500 truncate capitalize">{u.role}</p>
                        </div>
                      </motion.button>
                    ))}
                  </AnimatePresence>
                </ScrollArea>
              </div>

              {/* DM Chat Area */}
              <div className={`${selectedUser ? 'flex' : 'hidden lg:flex'} flex-1 flex-col bg-white`}>
                {selectedUser ? (
                  <>
                    {/* DM Header with back button on mobile */}
                    <motion.div 
                      className="p-3 lg:p-4 border-b flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-purple-50"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <Button
                        variant="ghost"
                        size="sm"
                        className="lg:hidden h-8 w-8 p-0"
                        onClick={() => setSelectedUser(null)}
                      >
                        ←
                      </Button>
                      <div className="w-10 h-10 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-lg flex items-center justify-center shadow-md">
                        <User className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-sm lg:text-base">
                          {users.find((u) => u.id === selectedUser)?.name}
                        </h3>
                        <p className="text-xs lg:text-sm text-gray-500 capitalize">
                          {users.find((u) => u.id === selectedUser)?.role}
                        </p>
                      </div>
                    </motion.div>

                    {/* DM Messages */}
                    <ScrollArea className="flex-1 p-3 lg:p-4 bg-gradient-to-b from-gray-50 to-white">
                      <div className="space-y-3 lg:space-y-4">
                        <AnimatePresence>
                          {dmMessages.map((msg, index) => {
                            const isSent = msg.senderId === user?.id;
                            const displayName = msg.senderName || 'Unknown';
                            return (
                              <motion.div
                                key={msg.id}
                                className={`flex gap-2 lg:gap-3 ${isSent ? 'flex-row-reverse' : ''}`}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0 }}
                                transition={{ delay: index * 0.05 }}
                              >
                                <div className={`w-8 h-8 ${isSent ? 'bg-blue-600' : 'bg-indigo-600'} rounded-full flex items-center justify-center text-white text-xs lg:text-sm font-medium flex-shrink-0`}>
                                  {displayName.charAt(0).toUpperCase()}
                                </div>
                                <div className={`flex-1 min-w-0 ${isSent ? 'text-right' : ''}`}>
                                  <div className={`flex items-baseline gap-2 flex-wrap ${isSent ? 'justify-end' : 'justify-start'}`}>
                                    <span className="font-semibold text-xs lg:text-sm">{displayName}</span>
                                    <span className="text-xs text-gray-500">
                                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                  </div>
                                  <motion.p
                                    className={`text-sm mt-1 inline-block px-3 py-2 rounded-lg max-w-[75%] break-words ${
                                      isSent ? 'bg-blue-100 text-blue-900' : 'bg-gray-100 text-gray-900'
                                    }`}
                                    initial={{ scale: 0.95 }}
                                    animate={{ scale: 1 }}
                                  >
                                    {msg.content}
                                  </motion.p>
                                </div>
                              </motion.div>
                            );
                          })}
                        </AnimatePresence>
                        {isTyping && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="flex gap-2 items-center text-sm text-gray-500"
                          >
                            <div className="flex gap-1">
                              <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity }} />
                              <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }} />
                              <motion.div className="w-2 h-2 bg-gray-400 rounded-full" animate={{ y: [0, -5, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }} />
                            </div>
                            <span>Someone is typing...</span>
                          </motion.div>
                        )}
                        <div ref={messagesEndRef} />
                      </div>
                    </ScrollArea>

                    {/* DM Input */}
                    <motion.div 
                      className="p-3 lg:p-4 border-t bg-white"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <div className="flex gap-2">
                        <Input
                          placeholder="Type a message..."
                          value={dmInput}
                          onChange={(e) => setDmInput(e.target.value)}
                          onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && sendDirectMessage()}
                          className="h-10 lg:h-10 text-base flex-1"
                        />
                        <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                          <Button 
                            onClick={sendDirectMessage} 
                            size="sm" 
                            className="h-10 w-10 lg:w-auto lg:px-4 flex-shrink-0 bg-gradient-to-r from-indigo-600 to-purple-600"
                            disabled={!dmInput.trim()}
                          >
                            <Send className="w-4 h-4" />
                          </Button>
                        </motion.div>
                      </div>
                    </motion.div>
                  </>
                ) : (
                  <div className="flex-1 hidden lg:flex items-center justify-center text-gray-500 text-sm bg-gradient-to-br from-gray-50 to-gray-100">
                    <div className="text-center">
                      <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                      <p className="font-medium">Select a user to start a conversation</p>
                      <p className="text-xs mt-2">Choose from the list on the left</p>
                    </div>
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}