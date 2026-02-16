import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Heart, 
  MessageCircle, 
  Share2, 
  MoreVertical,
  ThumbsUp,
  Award,
  Flame,
  Dumbbell,
  Trophy,
  Clock,
  Calendar,
  Image as ImageIcon,
  Send
} from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, query, where, getDocs, addDoc, orderBy, limit } from 'firebase/firestore';

interface Post {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  content: string;
  image?: string;
  workout?: {
    name: string;
    duration: number;
    calories: number;
  };
  likes: number;
  comments: number;
  timestamp: string;
  liked: boolean;
}

interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: string;
}

const SocialFeed: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [selectedPost, setSelectedPost] = useState<string | null>(null);
  const [comments, setComments] = useState<{ [key: string]: Comment[] }>({});
  const [newComment, setNewComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('feed');

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      
      // Mock data for now
      const mockPosts: Post[] = [
        {
          id: '1',
          userId: 'user1',
          userName: 'Sarah Johnson',
          userPhoto: '',
          content: 'Just crushed a new personal record on deadlifts! 140kg for 5 reps! 💪',
          workout: {
            name: 'Leg Day PR',
            duration: 60,
            calories: 450
          },
          likes: 24,
          comments: 5,
          timestamp: '2 hours ago',
          liked: false
        },
        {
          id: '2',
          userId: 'user2',
          userName: 'Mike Chen',
          userPhoto: '',
          content: 'Morning cardio session done! 5km run before work. Who else is getting their steps in? 🏃',
          image: 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=400',
          likes: 15,
          comments: 3,
          timestamp: '5 hours ago',
          liked: true
        },
        {
          id: '3',
          userId: 'user3',
          userName: 'Emma Wilson',
          userPhoto: '',
          content: 'New personal best on bench press today! 80kg x 3. Small progress is still progress! 🏋️‍♀️',
          workout: {
            name: 'Chest Day',
            duration: 45,
            calories: 320
          },
          likes: 31,
          comments: 7,
          timestamp: '1 day ago',
          liked: false
        },
        {
          id: '4',
          userId: 'user4',
          userName: 'Alex Rivera',
          userPhoto: '',
          content: 'Hit a 30-day streak today! Never felt stronger. Thanks to everyone in this community for the motivation! 🔥',
          likes: 42,
          comments: 8,
          timestamp: '1 day ago',
          liked: false
        }
      ];

      setPosts(mockPosts);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = () => {
    if (!newPost.trim()) return;

    const post: Post = {
      id: Date.now().toString(),
      userId: 'currentUser',
      userName: 'You',
      userPhoto: '',
      content: newPost,
      likes: 0,
      comments: 0,
      timestamp: 'Just now',
      liked: false
    };

    setPosts([post, ...posts]);
    setNewPost('');
  };

  const handleLikePost = (postId: string) => {
    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, likes: post.liked ? post.likes - 1 : post.likes + 1, liked: !post.liked }
        : post
    ));
  };

  const handleAddComment = (postId: string) => {
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: Date.now().toString(),
      userId: 'currentUser',
      userName: 'You',
      content: newComment,
      timestamp: 'Just now'
    };

    setComments({
      ...comments,
      [postId]: [...(comments[postId] || []), comment]
    });

    setPosts(posts.map(post => 
      post.id === postId 
        ? { ...post, comments: post.comments + 1 }
        : post
    ));

    setNewComment('');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <Users className="animate-spin text-emerald-500" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="lg:ml-20">
        {/* Header */}
        <div className="bg-slate-800/50 border-b border-slate-700 p-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">Community</h1>
              <p className="text-slate-400 mt-1">Connect with fellow fitness enthusiasts</p>
            </div>
            <div className="flex gap-2 bg-slate-800 p-1 rounded-xl border border-slate-700">
              <button
                onClick={() => setActiveTab('feed')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'feed' ? 'bg-emerald-500 text-slate-900' : 'text-slate-400'
                }`}
              >
                Feed
              </button>
              <button
                onClick={() => setActiveTab('trending')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'trending' ? 'bg-emerald-500 text-slate-900' : 'text-slate-400'
                }`}
              >
                Trending
              </button>
              <button
                onClick={() => setActiveTab('following')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  activeTab === 'following' ? 'bg-emerald-500 text-slate-900' : 'text-slate-400'
                }`}
              >
                Following
              </button>
            </div>
          </div>
        </div>

        {/* Feed Content */}
        <div className="p-6 max-w-3xl mx-auto">
          {/* Create Post */}
          <div className="bg-slate-800 border border-slate-700 rounded-2xl p-4 mb-6">
            <div className="flex gap-3">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                <Users size={20} className="text-emerald-500" />
              </div>
              <div className="flex-1">
                <textarea
                  placeholder="Share your workout or achievement..."
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-700 border border-slate-600 rounded-xl p-3 text-sm focus:outline-none focus:border-emerald-500"
                />
                <div className="flex justify-between items-center mt-3">
                  <button className="p-2 hover:bg-slate-700 rounded-lg transition-colors">
                    <ImageIcon size={18} className="text-slate-400" />
                  </button>
                  <button
                    onClick={handleCreatePost}
                    disabled={!newPost.trim()}
                    className="bg-emerald-500 text-slate-900 px-6 py-2 rounded-lg font-medium hover:bg-emerald-400 transition-colors disabled:opacity-50"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Posts */}
          <div className="space-y-6">
            {posts.map((post) => (
              <div key={post.id} className="bg-slate-800 border border-slate-700 rounded-2xl overflow-hidden">
                {/* Post Header */}
                <div className="p-4 flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-emerald-500/20 rounded-full flex items-center justify-center">
                      <Users size={20} className="text-emerald-500" />
                    </div>
                    <div>
                      <h3 className="font-bold">{post.userName}</h3>
                      <p className="text-xs text-slate-400">{post.timestamp}</p>
                    </div>
                  </div>
                  <button className="p-2 hover:bg-slate-700 rounded-lg">
                    <MoreVertical size={18} className="text-slate-400" />
                  </button>
                </div>

                {/* Post Content */}
                <div className="px-4 pb-4">
                  <p className="text-sm mb-3">{post.content}</p>

                  {/* Workout Card */}
                  {post.workout && (
                    <div className="bg-slate-700/30 rounded-xl p-3 mb-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Dumbbell size={16} className="text-emerald-500" />
                        <span className="font-medium text-sm">{post.workout.name}</span>
                      </div>
                      <div className="flex gap-4 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {post.workout.duration} min
                        </span>
                        <span className="flex items-center gap-1">
                          <Flame size={12} /> {post.workout.calories} cal
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Image */}
                  {post.image && (
                    <img 
                      src={post.image} 
                      alt="Post" 
                      className="w-full rounded-xl mb-3"
                    />
                  )}

                  {/* Post Stats */}
                  <div className="flex items-center gap-4 text-sm text-slate-400 mb-3">
                    <span className="flex items-center gap-1">
                      <ThumbsUp size={14} /> {post.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle size={14} /> {post.comments}
                    </span>
                  </div>

                  {/* Post Actions */}
                  <div className="flex gap-4 pt-3 border-t border-slate-700">
                    <button
                      onClick={() => handleLikePost(post.id)}
                      className={`flex items-center gap-2 text-sm transition-colors ${
                        post.liked ? 'text-emerald-500' : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      <ThumbsUp size={18} />
                      Like
                    </button>
                    <button
                      onClick={() => setSelectedPost(selectedPost === post.id ? null : post.id)}
                      className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
                    >
                      <MessageCircle size={18} />
                      Comment
                    </button>
                    <button className="flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
                      <Share2 size={18} />
                      Share
                    </button>
                  </div>

                  {/* Comments Section */}
                  {selectedPost === post.id && (
                    <div className="mt-4 pt-4 border-t border-slate-700">
                      {/* Existing Comments */}
                      {comments[post.id]?.map((comment) => (
                        <div key={comment.id} className="flex gap-3 mb-3">
                          <div className="w-8 h-8 bg-slate-700 rounded-full flex items-center justify-center flex-shrink-0">
                            <Users size={14} className="text-slate-400" />
                          </div>
                          <div className="flex-1">
                            <div className="bg-slate-700/30 rounded-lg p-3">
                              <p className="text-xs font-medium mb-1">{comment.userName}</p>
                              <p className="text-sm">{comment.content}</p>
                            </div>
                            <p className="text-xs text-slate-500 mt-1">{comment.timestamp}</p>
                          </div>
                        </div>
                      ))}

                      {/* Add Comment */}
                      <div className="flex gap-3 mt-3">
                        <div className="w-8 h-8 bg-emerald-500/20 rounded-full flex items-center justify-center flex-shrink-0">
                          <Users size={14} className="text-emerald-500" />
                        </div>
                        <div className="flex-1 flex gap-2">
                          <input
                            type="text"
                            placeholder="Write a comment..."
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            className="flex-1 bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-emerald-500"
                          />
                          <button
                            onClick={() => handleAddComment(post.id)}
                            disabled={!newComment.trim()}
                            className="bg-emerald-500 text-slate-900 px-4 rounded-lg font-medium hover:bg-emerald-400 transition-colors disabled:opacity-50"
                          >
                            <Send size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialFeed;