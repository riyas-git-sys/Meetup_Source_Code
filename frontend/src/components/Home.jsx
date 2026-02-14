import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Home = ({user}) => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredUsers, setFilteredUsers] = useState([]);

    useEffect(() => {
        fetchUsers();
    }, []);

    useEffect(() => {
        if(searchTerm.trim() === ''){
            setFilteredUsers(users)
        }else{
            const filtered = users.filter(otherUser => {
                const userName = otherUser?.name || '';
                const userEmail = otherUser?.email || '';
                return (
                    userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    userEmail.toLowerCase().includes(searchTerm.toLowerCase())
                );
            })
            setFilteredUsers(filtered);
        }
    }, [searchTerm, users])

    const fetchUsers = async() => {
        try{
            setLoading(true);
            const response = await axios.get('/meetup/user/all')
            console.log(response.data.users)

            if(response.data.success){
                const safeUsers = response.data.users.map(user => ({
                    _id: user._id || '',
                    name: user.name || 'Unknown User',
                    email: user.email || 'No email',
                    profilePicture: user.profilePicture || '',
                    bio: user.bio || '',
                    location: user.location || '',
                    interests: Array.isArray(user.interests) ? user.interests : [],
                    isOnline: user.isOnline || false,
                    createdAt: user.createdAt || new Date().toISOString()
                }));
                setUsers(safeUsers)
                setFilteredUsers(safeUsers)
            }
        }catch(err){
            console.error('Error fetching users:', err);
            setError('Failed to load users. Please try again.');
        }
        finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString) => {
    if (!dateString) return 'Recently';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Recently';
      
      const now = new Date();
      const diffMs = now - date;
      const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

      if (diffDays === 0) {
        return 'Today';
      } else if (diffDays === 1) {
        return 'Yesterday';
      } else if (diffDays < 7) {
        return `${diffDays} days ago`;
      } else {
        return date.toLocaleDateString();
      }
    } catch {
      return 'Recently';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg text-gray-600">Loading users...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome to Meetup, {user?.name || 'User'}!
          </h1>
          <p className="text-gray-600 mt-2">
            Connect with {users.length} other user{users.length !== 1 ? 's' : ''} in our community
          </p>
        </div>

        {/* Stats Card */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">Total Users</h3>
            <p className="text-3xl font-bold text-blue-600 mt-2">{users.length}</p>
            <p className="text-gray-500 text-sm mt-1">Active members</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">New This Week</h3>
            <p className="text-3xl font-bold text-green-600 mt-2">
              {users.filter(u => {
                try {
                  const userDate = new Date(u.createdAt);
                  const weekAgo = new Date();
                  weekAgo.setDate(weekAgo.getDate() - 7);
                  return userDate > weekAgo;
                } catch {
                  return false;
                }
              }).length}
            </p>
            <p className="text-gray-500 text-sm mt-1">Recently joined</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900">Online Now</h3>
            <p className="text-3xl font-bold text-purple-600 mt-2">
              {users.filter(u => u.isOnline).length}
            </p>
            <p className="text-gray-500 text-sm mt-1">Currently active</p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="mb-8">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
              </svg>
            </div>
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg bg-white shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          {searchTerm && (
            <p className="text-sm text-gray-500 mt-2">
              Found {filteredUsers.length} user{filteredUsers.length !== 1 ? 's' : ''} matching "{searchTerm}"
            </p>
          )}
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Users Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredUsers.length > 0 ? (
            filteredUsers.map((otherUser) => {
              // Safe access to user properties
              const userName = otherUser?.name || 'Unknown User';
              const userEmail = otherUser?.email || 'No email';
              const userProfilePicture = otherUser?.profilePicture || '';
              const userBio = otherUser?.bio || '';
              const userLocation = otherUser?.location || '';
              const userInterests = Array.isArray(otherUser?.interests) ? otherUser.interests : [];
              const userIsOnline = otherUser?.isOnline || false;
              const userCreatedAt = otherUser?.createdAt || '';

              // Show fallback if no profile picture
              const showFallback = !userProfilePicture;

              return (
                <div
                  key={otherUser._id || Math.random()}
                  className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300"
                >
                  {/* User Card Header */}
                  <div className="p-6">
                    <div className="flex items-center space-x-4">
                      <div className="relative">
                        <div className="w-16 h-16 rounded-full overflow-hidden bg-gray-200 relative">
                          {!showFallback ? (
                            <img
                              src={userProfilePicture}
                              alt={userName}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                // Simplified error handler
                                const target = e.target;
                                target.style.display = 'none';
                                const fallback = target.parentNode.querySelector('.profile-fallback');
                                if (fallback) fallback.style.display = 'flex';
                              }}
                            />
                          ) : null}
                          
                          {/* Fallback with initial */}
                          <div 
                            className={`profile-fallback w-full h-full flex items-center justify-center bg-gradient-to-r from-blue-500 to-purple-600 ${!showFallback ? 'hidden' : ''}`}
                          >
                            <span className="text-white text-xl font-bold">
                              {userName.charAt(0).toUpperCase()}
                            </span>
                          </div>
                        </div>
                        {userIsOnline && (
                          <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900 truncate">
                          {userName}
                        </h3>
                        <p className="text-sm text-gray-500 truncate">
                          {userEmail}
                        </p>
                        <div className="flex items-center mt-1">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${userIsOnline ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                            <span className={`w-2 h-2 rounded-full mr-1 ${userIsOnline ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                            {userIsOnline ? 'Online' : 'Offline'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* User Info */}
                    {userBio && (
                      <p className="mt-4 text-gray-600 text-sm line-clamp-2">
                        {userBio}
                      </p>
                    )}

                    {userLocation && (
                      <div className="mt-3 flex items-center text-sm text-gray-500">
                        <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                        </svg>
                        {userLocation}
                      </div>
                    )}

                    {/* Interests */}
                    {userInterests.length > 0 && (
                      <div className="mt-3">
                        <div className="flex flex-wrap gap-1">
                          {userInterests.slice(0, 3).map((interest, index) => (
                            <span
                              key={index}
                              className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                            >
                              {interest || 'Interest'}
                            </span>
                          ))}
                          {userInterests.length > 3 && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                              +{userInterests.length - 3} more
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Join Date */}
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-xs text-gray-500">
                        Joined {formatDate(userCreatedAt)}
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="px-6 py-4 bg-gray-50 flex space-x-3">
                    <button
                      onClick={() => {
                        alert(`Sending connection request to ${userName}`);
                      }}
                      className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                    >
                      Connect
                    </button>
                    <Link
                      to={`/profile/${otherUser._id}`}
                      className="flex-1 px-4 py-2 bg-white text-gray-700 text-sm font-medium rounded-lg border border-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 text-center"
                    >
                      View Profile
                    </Link>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="col-span-full">
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5 2.0a10.5 10.5 0 01-21 0" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {searchTerm ? 'No users found' : 'No other users yet'}
                </h3>
                <p className="text-gray-500">
                  {searchTerm 
                    ? 'Try a different search term' 
                    : 'Be the first to invite friends to join!'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Tips Section */}
        <div className="mt-12 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Make Meaningful Connections
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 10.5a1.5 1.5 0 113 0v6a1.5 1.5 0 01-3 0v-6zM6 10.333v5.43a2 2 0 001.106 1.79l.05.025A4 4 0 008.943 18h5.416a2 2 0 001.962-1.608l1.2-6A2 2 0 0015.56 8H12V4a2 2 0 00-2-2 1 1 0 00-1 1v.667a4 4 0 01-.8 2.4L6.8 7.933a4 4 0 00-.8 2.4z" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Send Connection Requests</h3>
                <p className="text-gray-600 text-sm">Reach out to people with similar interests</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Build Your Network</h3>
                <p className="text-gray-600 text-sm">Connect with professionals and like-minded people</p>
              </div>
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v3.586L7.707 9.293a1 1 0 00-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 10.586V7z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">Share Experiences</h3>
                <p className="text-gray-600 text-sm">Create and join meetups to share knowledge</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home