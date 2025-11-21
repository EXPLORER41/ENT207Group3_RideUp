
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Heart, MessageCircle, MapPin, User, Send, Trash2 } from "lucide-react";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { format } from "date-fns";
import { base44 } from "@/api/base44Client";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Link } from 'react-router-dom'; // Added this import for navigation

// Placeholder for createPageUrl function. In a real application,
// this function would typically be imported from a routing utility file
// or defined globally based on your project's routing setup (e.g., using React Router).
const createPageUrl = (pageName) => {
  switch (pageName) {
    case "UserProfile":
      return "/profile"; // Assuming a '/profile' route for user profiles
    // Add other page mappings if necessary
    default:
      return `/${pageName.toLowerCase()}`;
  }
};

export default function PostCard({ post, onLike }) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const queryClient = useQueryClient();

  const { data: currentUser } = useQuery({
    queryKey: ['user'],
    queryFn: () => base44.auth.me(),
  });

  const addCommentMutation = useMutation({
    mutationFn: async ({ postId, comment }) => {
      // It is good practice to fetch the latest state of comments before updating
      // to avoid stale data issues, especially if comments can be added concurrently.
      const currentPostList = await base44.entities.Post.list();
      const targetPost = currentPostList.find(p => p.id === postId);
      const existingComments = targetPost.comments || [];
      
      return base44.entities.Post.update(postId, {
        comments: [...existingComments, comment]
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      setCommentText("");
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: (postId) => base44.entities.Post.delete(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const handleAddComment = () => {
    if (!commentText.trim() || !currentUser) return;

    const newComment = {
      user_email: currentUser.email,
      user_name: currentUser.full_name || currentUser.email.split('@')[0],
      text: commentText,
      timestamp: new Date().toISOString()
    };

    addCommentMutation.mutate({ postId: post.id, comment: newComment });
  };

  const handleDeletePost = () => {
    deletePostMutation.mutate(post.id);
    setShowDeleteDialog(false);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleAddComment();
    }
  };

  const comments = post.comments || [];
  const isOwner = currentUser && post.created_by === currentUser.email;
  const posterName = post.created_by?.split('@')[0] || 'Rider'; // Defined posterName

  return (
    <>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-500 border border-gray-100 group"
      >
        {post.image_url && (
          <div className="relative h-64 overflow-hidden">
            <img
              src={post.image_url}
              alt={post.title}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
            {post.location && (
              <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full">
                <MapPin className="w-3 h-3 text-purple-500" />
                <span className="text-xs font-medium text-gray-700">{post.location}</span>
              </div>
            )}
            {isOwner && (
              <div className="absolute top-3 right-3">
                <Button
                  onClick={() => setShowDeleteDialog(true)}
                  size="icon"
                  variant="destructive"
                  className="rounded-full bg-red-500 hover:bg-red-600 shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>
        )}
        
        <div className="p-6">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-xl font-bold text-gray-900 line-clamp-2 flex-1">
              {post.title}
            </h3>
            {isOwner && !post.image_url && (
              <Button
                onClick={() => setShowDeleteDialog(true)}
                size="icon"
                variant="ghost"
                className="text-red-500 hover:text-red-600 hover:bg-red-50 ml-2"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
          </div>
          <p className="text-gray-600 text-sm mb-4 line-clamp-3">
            {post.content}
          </p>

          {post.tags && post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {post.tags.slice(0, 3).map((tag, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-gradient-to-r from-purple-50 to-indigo-50 text-purple-600 text-xs font-medium rounded-full border border-purple-100"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            {/* Wrapped the user info section with a Link component */}
            <Link 
              to={`${createPageUrl("UserProfile")}?email=${post.created_by}`}
              className="flex items-center gap-3 text-sm text-gray-500 hover:opacity-70 transition-opacity"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-indigo-400 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-700">
                  {posterName} {/* Using the new posterName variable */}
                </p>
                <span className="text-xs text-gray-500">
                  {post.created_date ? format(new Date(post.created_date), 'MMM d') : ''}
                </span>
              </div>
            </Link>
            
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onLike(post)}
                className="hover:bg-red-50 hover:text-red-500 transition-colors"
              >
                <Heart className="w-4 h-4 mr-1" />
                <span className="text-sm font-medium">{post.likes || 0}</span>
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowComments(!showComments)}
                className="hover:bg-blue-50 hover:text-blue-500 transition-colors"
              >
                <MessageCircle className="w-4 h-4 mr-1" />
                <span className="text-sm font-medium">{comments.length}</span>
              </Button>
            </div>
          </div>

          {/* Comments Section */}
          {showComments && (
            <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
              {/* Existing Comments */}
              {comments.length > 0 && (
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {comments.map((comment, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-2xl p-3">
                      <div className="flex items-start gap-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center flex-shrink-0">
                          <User className="w-4 h-4 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900">
                            {comment.user_name}
                          </p>
                          <p className="text-sm text-gray-600 mt-1 break-words">
                            {comment.text}
                          </p>
                          {comment.timestamp && (
                            <p className="text-xs text-gray-400 mt-1">
                              {format(new Date(comment.timestamp), 'MMM d, h:mm a')}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Comment */}
              <div className="flex gap-2 items-center">
                <Input
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Write a comment..."
                  className="flex-1 rounded-full border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                  disabled={addCommentMutation.isPending}
                />
                <Button
                  onClick={handleAddComment}
                  disabled={!commentText.trim() || addCommentMutation.isPending}
                  size="icon"
                  className="rounded-full bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 shadow-lg"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Post?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this post? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeletePost}
              className="bg-red-500 hover:bg-red-600"
            >
              {deletePostMutation.isPending ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}