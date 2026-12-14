import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import {
  useAuthorStats,
  useAuthorBooks,
  useAuthorActivity,
} from "@/hooks/useAuthorData";
import Header from "@/components/Header";
import AddBookModal from "@/components/AddBookModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  Plus,
  Edit3,
  Eye,
  Users,
  TrendingUp,
  DollarSign,
  MessageCircle,
  Star,
  BarChart3,
  PenTool,
  Calendar,
  Download,
  X,
  Trash2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

// This is the main page that authors see when they log in
// It shows their books, statistics, and recent activity
export default function AuthorPortal() {
  // Get information about who is logged in
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast(); // For showing messages to the user

  // Get data from the server about this author
  // Note: These hooks automatically fetch data from our API
  const { data: authorStats, isLoading: statsLoading } = useAuthorStats(); // Numbers like books published
  const { data: authorBooks, isLoading: booksLoading } = useAuthorBooks(); // List of books
  const { data: authorActivity, isLoading: activityLoading } = useAuthorActivity(); // Recent events

  const [readerMessagesOpen, setReaderMessagesOpen] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [editBook, setEditBook] = useState<any | null>(null);
  const [editForm, setEditForm] = useState<any>({});
  const [editLoading, setEditLoading] = useState(false);

  const [messageSearch, setMessageSearch] = useState("");
  const [messagePage, setMessagePage] = useState(1);
  const messagesPerPage = 10;

  // Fetch reader messages when modal opens
  const fetchReaderMessages = async () => {
    setLoadingMessages(true);
    try {
      const res = await fetch("/api/author/reader-messages");
      const data = await res.json();
      setMessages(data);
    } catch (e) {
      setMessages([]);
    }
    setLoadingMessages(false);
  };

  const handleOpenReaderMessages = () => {
    setReaderMessagesOpen(true);
    fetchReaderMessages();
  };

  const handleDeleteMessage = async (commentId: string) => {
    if (!window.confirm("Are you sure you want to delete this comment?"))
      return;
    try {
      await fetch(`/api/author/reader-messages/${commentId}`, {
        method: "DELETE",
      });
      setMessages((msgs) => msgs.filter((m) => m.id !== commentId));
    } catch (e) {
      alert("Failed to delete comment");
    }
  };

  const handleDeleteBook = async (bookId: string) => {
    if (
      !window.confirm(
        "Are you sure you want to delete this book? This cannot be undone."
      )
    )
      return;
    try {
      await fetch(`/api/author/books/${bookId}`, { method: "DELETE" });
     
      // Optionally, refetch books or remove from UI
      window.location.reload();
    } catch (e) {
      alert("Failed to delete book");
    }
  };

  const handleOpenEditBook = (book: any) => {
    console.log("Editing book:", book); // Debug: check if cover_image_url is present
    setEditBook(book);
    setEditForm({ ...book });
  };

  const handleEditFormChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      await fetch(`/api/author/books/${editBook.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });
      setEditBook(null);
      window.location.reload();
    } catch (e) {
      alert("Failed to update book");
    }
    setEditLoading(false);
  };

  // Check if user is logged in - if not, send them to login page
  // I learned about useEffect from React docs - it runs when things change
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      console.log("User not logged in, redirecting to login"); // Debug log
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });

      // Wait a bit before redirecting so user can see the message
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Make sure only authors can access this page
  // Regular readers should not see author tools
  useEffect(() => {
    if (!isLoading && isAuthenticated && user && !(user as any).isAuthor) {
      console.log("User is not an author, blocking access"); // Debug
      toast({
        title: "Access Denied",
        description: "This page is only for authors and writers.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/"; // Send them back to home page
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-primary-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent-500 mx-auto"></div>
            <p className="mt-4 text-primary-600">Loading author portal...</p>
          </div>
        </div>
      </div>
    );
  }

  // Create the statistics cards - this took me forever to figure out!
  // I'm using an array to make it easier to loop through in the JSX
  const stats = [
    {
      title: "Published Books",
      value: statsLoading
        ? "..."
        : (authorStats?.publishedBooks || 0).toString(),
      change: "Total published",
      icon: BookOpen,
      color: "text-blue-600",
    },
    {
      title: "Total Sales",
      value: statsLoading ? "..." : (authorStats?.totalSales || 0).toString(),
      change: "Books sold",
      icon: DollarSign,
      color: "text-green-600",
    },
    {
      title: "Readers",
      value: statsLoading ? "..." : (authorStats?.readers || 0).toString(),
      change: "Unique readers",
      icon: Users,
      color: "text-purple-600",
    },
    {
      title: "Average Rating",
      
      // NOTE: toFixed(1) rounds to 1 decimal place - learned this the hard way!
      value: statsLoading
        ? "..."
        : (authorStats?.averageRating || 0).toFixed(1),
      change: "Overall rating",
      icon: Star,
      color: "text-yellow-600",
    },
  ];

  // Get the 5 most recent books from the full list
  // TODO: Maybe the API should handle this instead of doing it here?
  const recentBooks = authorBooks?.slice(0, 5) || [];
  console.log("Recent books to display:", recentBooks.length); // Debug

  const filteredMessages = messages.filter(
    (msg) =>
      msg.content.toLowerCase().includes(messageSearch.toLowerCase()) ||
      (msg.commenterName &&
        msg.commenterName
          .toLowerCase()
          .includes(messageSearch.toLowerCase())) ||
      (msg.bookTitle &&
        msg.bookTitle.toLowerCase().includes(messageSearch.toLowerCase()))
  );
  const paginatedMessages = filteredMessages.slice(
    (messagePage - 1) * messagesPerPage,
    messagePage * messagesPerPage
  );

  return (
    <div className="min-h-screen bg-primary-50">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-display font-bold text-primary-700">
                Welcome back, {(user as any)?.firstName || "Author"}!
              </h1>
              <p className="text-primary-600 mt-2">
                Manage your books, track sales, and connect with readers
              </p>
            </div>
            <AddBookModal>
              <Button className="bg-accent-500 hover:bg-accent-600">
                <Plus className="w-4 h-4 mr-2" />
                Add New Book
              </Button>
            </AddBookModal>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-primary-600">
                      {stat.title}
                    </p>
                    <p className="text-2xl font-bold text-primary-700">
                      {stat.value}
                    </p>
                    <p className="text-xs text-primary-500 mt-1">
                      {stat.change}
                    </p>
                  </div>
                  <div
                    className={`p-2 rounded-full bg-primary-100 ${stat.color}`}
                  >
                    <stat.icon className="w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Books */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center">
                      <BookOpen className="w-5 h-5 mr-2" />
                      Your Books
                    </CardTitle>
                    <div className="flex items-center space-x-4 mt-2">
                      <div className="text-sm text-primary-600">
                        <span className="font-medium">
                          {booksLoading
                            ? "..."
                            : authorBooks?.filter((book) => book.isAvailable)
                                .length || 0}
                        </span>{" "}
                        Published
                      </div>
                      <div className="text-sm text-primary-600">
                        <span className="font-medium">
                          {booksLoading
                            ? "..."
                            : authorBooks?.filter((book) => !book.isAvailable)
                                .length || 0}
                        </span>{" "}
                        Pending Review
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Eye className="w-4 h-4 mr-2" />
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {booksLoading ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-500 mx-auto"></div>
                      <p className="mt-2 text-primary-600">Loading books...</p>
                    </div>
                  ) : recentBooks.length === 0 ? (
                    <div className="text-center py-8">
                      <BookOpen className="w-12 h-12 text-primary-300 mx-auto mb-4" />
                      <p className="text-primary-600">No books published yet</p>
                      <p className="text-sm text-primary-500">
                        Create your first book to get started!
                      </p>
                    </div>
                  ) : (
                    recentBooks.map((book) => (
                      <div
                        key={book.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-primary-50"
                      >
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-16 bg-primary-200 rounded flex items-center justify-center">
                            <BookOpen className="w-6 h-6 text-primary-500" />
                          </div>
                          <div>
                            <h3 className="font-medium text-primary-700">
                              {book.title}
                            </h3>
                            <div className="flex items-center space-x-4 mt-1">
                              <Badge variant={book.isAvailable ? "default" : "secondary"}>
                                {book.isAvailable ? "Published" : "Pending Review"}
                              </Badge>
                              <span className="text-sm text-primary-500">
                                {book.updatedAt
                                  ? `Updated ${new Date(
                                      book.updatedAt
                                    ).toLocaleDateString()}`
                                  : "Recently created"}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <p className="text-sm font-medium text-primary-700">
                              {book.price || "Free"}
                            </p>
                            <p className="text-xs text-primary-500">Price</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm font-medium text-primary-700">
                              {book.rating || "0.0"}
                            </p>
                            <p className="text-xs text-primary-500">Rating</p>
                          </div>
                          <div className="flex gap-2 mt-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleOpenEditBook(book)}
                            >
                              <Edit3 className="w-4 h-4 mr-1" /> Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDeleteBook(book.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-1" /> Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions & Analytics */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <PenTool className="w-5 h-5 mr-2" />
                  Quick Actions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <AddBookModal>
                    <Button variant="outline" className="w-full justify-start">
                      <Plus className="w-4 h-4 mr-2" />
                      Create New Book
                    </Button>
                  </AddBookModal>
                  <Button variant="outline" className="w-full justify-start">
                    <Edit3 className="w-4 h-4 mr-2" />
                    Edit Draft
                  </Button>
                  <Button variant="outline" className="w-full justify-start">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View Analytics
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full justify-start"
                    onClick={handleOpenReaderMessages}
                  >
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Reader Messages
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activityLoading ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent-500 mx-auto"></div>
                      <p className="mt-2 text-primary-600">
                        Loading activity...
                      </p>
                    </div>
                  ) : authorActivity && authorActivity.length > 0 ? (
                    authorActivity.slice(0, 5).map((activity) => (
                      <div
                        key={activity.id}
                        className="flex items-center space-x-3"
                      >
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            activity.type === "book_published"
                              ? "bg-blue-100"
                              : activity.type === "book_reviewed"
                              ? "bg-yellow-100"
                              : activity.type === "book_purchased"
                              ? "bg-green-100"
                              : "bg-purple-100"
                          }`}
                        >
                          {activity.type === "book_published" ? (
                            <BookOpen className="w-4 h-4 text-blue-600" />
                          ) : activity.type === "book_reviewed" ? (
                            <Star className="w-4 h-4 text-yellow-600" />
                          ) : activity.type === "book_purchased" ? (
                            <DollarSign className="w-4 h-4 text-green-600" />
                          ) : (
                            <Users className="w-4 h-4 text-purple-600" />
                          )}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-primary-700">
                            {activity.description}
                          </p>
                          <p className="text-xs text-primary-500">
                            {new Date(activity.timestamp).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <TrendingUp className="w-12 h-12 text-primary-300 mx-auto mb-4" />
                      <p className="text-primary-600">No recent activity</p>
                      <p className="text-sm text-primary-500">
                        Activity will appear here as you publish books
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
      {/* Reader Messages Modal */}
      <Dialog open={readerMessagesOpen} onOpenChange={setReaderMessagesOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" /> Reader Messages
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setReaderMessagesOpen(false)}
            >
              <X className="w-4 h-4" />
            </Button>
          </DialogHeader>
          <div className="mb-4 flex gap-2 items-center">
            <Input
              type="text"
              placeholder="Search messages..."
              value={messageSearch}
              onChange={(e) => {
                setMessageSearch(e.target.value);
                setMessagePage(1);
              }}
              className="w-full"
            />
          </div>
          {loadingMessages ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
            </div>
          ) : paginatedMessages.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No reader messages found.
            </div>
          ) : (
            <div className="space-y-4">
              {paginatedMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="border rounded p-3 flex flex-col gap-1 bg-primary-50"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-semibold">
                      {msg.commenterName || `User #${msg.commenterId}`}
                    </div>
                    <div className="text-xs text-gray-400">
                      {new Date(msg.createdAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-sm text-primary-800">{msg.content}</div>
                  <div className="flex items-center gap-2 text-xs text-gray-500 mt-1">
                    <Eye className="w-3 h-3" /> {msg.bookTitle} /{" "}
                    {msg.discussionTitle}
                  </div>
                  <div className="flex gap-2 mt-2">
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDeleteMessage(msg.id)}
                    >
                      <Trash2 className="w-4 h-4 mr-1" /> Delete
                    </Button>
                  </div>
                </div>
              ))}
              {/* Pagination Controls */}
              <div className="flex justify-between items-center mt-4">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={messagePage === 1}
                  onClick={() => setMessagePage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <span>
                  Page {messagePage} of{" "}
                  {Math.ceil(filteredMessages.length / messagesPerPage)}
                </span>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={
                    messagePage ===
                    Math.ceil(filteredMessages.length / messagesPerPage)
                  }
                  onClick={() => setMessagePage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
      {/* Edit Book Modal */}
      <Dialog open={!!editBook} onOpenChange={() => setEditBook(null)}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <Edit3 className="w-5 h-5" /> Edit Book
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setEditBook(null)}
            >
              <X className="w-4 h-4" />
            </Button>
          </DialogHeader>
          {editBook && (
            <form onSubmit={handleEditBookSubmit} className="space-y-4">
              <Label>Title</Label>
              <Input
                type="text"
                name="title"
                value={editForm.title || ""}
                onChange={handleEditFormChange}
                required
              />
              <Label>Author</Label>
              <Input
                type="text"
                name="author"
                value={editForm.author || ""}
                onChange={handleEditFormChange}
                required
              />
              <Label>Category</Label>
              <Input
                type="text"
                name="category"
                value={editForm.category || ""}
                onChange={handleEditFormChange}
                required
              />
              <Label>Summary</Label>
              <textarea
                name="summary"
                value={editForm.summary || ""}
                onChange={handleEditFormChange}
                className="w-full border rounded p-2"
                required
              />
              <Label>Format</Label>
              <select
                name="format"
                value={editForm.format || "physical"}
                onChange={handleEditFormChange}
                className="w-full border rounded p-2"
              >
                <option value="physical">Physical</option>
                <option value="ebook">eBook</option>
              </select>
              <Label>PDF URL</Label>
              <Input
                type="text"
                name="pdf_url"
                value={editForm.pdf_url || ""}
                onChange={handleEditFormChange}
              />
              <Label>Audio URL</Label>
              <Input
                type="text"
                name="audio_url"
                value={editForm.audio_url || ""}
                onChange={handleEditFormChange}
              />
              <Label>Sample URL</Label>
              <Input
                type="text"
                name="sample_url"
                value={editForm.sample_url || ""}
                onChange={handleEditFormChange}
              />
              <Label>Price</Label>
              <Input
                type="number"
                step="0.01"
                name="price"
                value={editForm.price || ""}
                onChange={handleEditFormChange}
              />
              <Label>Language</Label>
              <Input
                type="text"
                name="language"
                value={editForm.language || ""}
                onChange={handleEditFormChange}
              />
              <Label>Total Pages</Label>
              <Input
                type="number"
                name="total_pages"
                value={editForm.total_pages || ""}
                onChange={handleEditFormChange}
              />
              <Label>Cover Image URL</Label>
              <Input
                type="text"
                name="cover_image_url"
                value={editForm.cover_image_url || ""}
                onChange={handleEditFormChange}
              />
              <Label>Publication Date</Label>
              <Input
                type="date"
                name="publication_date"
                value={
                  editForm.publication_date
                    ? editForm.publication_date.slice(0, 10)
                    : ""
                }
                onChange={handleEditFormChange}
              />
              <Label>Subcategory</Label>
              <Input
                type="text"
                name="subcategory"
                value={editForm.subcategory || ""}
                onChange={handleEditFormChange}
              />
              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditBook(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={editLoading}
                  className="bg-accent-500 hover:bg-accent-600 text-white"
                >
                  {editLoading ? "Saving..." : "Save Changes"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
