import React, { useState, useEffect, useCallback } from "react";
import { Toaster, toast } from "react-hot-toast";
import { Plus, ArrowUpDown, FolderOpen, Users, Mail, ShieldCheck } from "lucide-react";
import { taskService, authService } from "./services/api";
import AuthPage from "./components/AuthPage";
import Sidebar from "./components/Sidebar";
import TopNav from "./components/TopNav";
import StatsGrid from "./components/StatsGrid";
import TaskCard from "./components/TaskCard";
import TaskModal from "./components/TaskModal";
import ConfirmModal from "./components/ConfirmModal";

export default function App() {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("taskflow_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [tasks, setTasks] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    todo: 0,
    in_progress: 0,
    done: 0,
    completion_rate: 0,
  });

  const [activeNav, setActiveNav] = useState("Dashboard");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("created_at");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const isAdmin = user?.role === "admin";

  const handleLogout = () => {
    localStorage.removeItem("taskflow_token");
    localStorage.removeItem("taskflow_user");
    setUser(null);
    setTasks([]);
    setUsersList([]);
    toast.success("Signed out");
  };

  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const userIdFilter = isAdmin && selectedUserId ? Number(selectedUserId) : null;

      const requests = [
        taskService.getTasks({
          status: statusFilter,
          search: searchQuery,
          sort_by: sortBy,
          user_id: userIdFilter,
        }),
        taskService.getStats(userIdFilter),
      ];

      if (isAdmin) {
        requests.push(authService.getUsers());
      }

      const [tasksData, statsData, allUsers] = await Promise.all(requests);
      setTasks(tasksData);
      setStats(statsData);
      if (allUsers) setUsersList(allUsers);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      } else {
        toast.error("Unable to fetch workspace data");
      }
    } finally {
      setLoading(false);
    }
  }, [user, isAdmin, statusFilter, searchQuery, sortBy, selectedUserId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Show Login / Register screen if not authenticated
  if (!user) {
    return (
      <>
        <Toaster position="top-right" />
        <AuthPage onAuthSuccess={(loggedInUser) => setUser(loggedInUser)} />
      </>
    );
  }

  const handleSelectNav = (navId) => {
    setActiveNav(navId);
    if (["All", "To Do", "In Progress", "Done"].includes(navId)) {
      setStatusFilter(navId);
    } else if (navId === "Dashboard") {
      setStatusFilter("All");
    }
  };

  const handleSelectFilter = (filter) => {
    setStatusFilter(filter);
    setActiveNav(filter === "All" ? "Dashboard" : filter);
  };

  const handleSaveTask = async (formData) => {
    try {
      setSubmitting(true);
      if (editingTask) {
        await taskService.updateTask(editingTask.id, formData);
        toast.success("Task updated");
      } else {
        await taskService.createTask(formData);
        toast.success("New task created");
      }
      setIsTaskModalOpen(false);
      setEditingTask(null);
      await fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save task");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      await taskService.updateStatus(taskId, newStatus);
      toast.success(`Moved to ${newStatus}`);
      await fetchData();
    } catch (err) {
      toast.error("Failed to update status");
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTask) return;
    try {
      setSubmitting(true);
      await taskService.deleteTask(deletingTask.id);
      toast.success("Task deleted");
      setDeletingTask(null);
      await fetchData();
    } catch (err) {
      toast.error("Failed to delete task");
    } finally {
      setSubmitting(false);
    }
  };

  const filterTabs = ["All", "To Do", "In Progress", "Done"];

  return (
    <div className="min-h-screen flex bg-cream-100 text-slate-800">
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />

      <Sidebar
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        stats={stats}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        isAdmin={isAdmin}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopNav
          title={
            activeNav === "Dashboard"
              ? isAdmin
                ? "Admin Oversight Dashboard"
                : "My Task Dashboard"
              : activeNav === "Team"
              ? "Team Members Directory"
              : `${activeNav} Tasks`
          }
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          user={user}
          onLogout={handleLogout}
        />

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {activeNav === "Team" && isAdmin ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {usersList.map((member) => (
                <div
                  key={member.id}
                  className="bg-white rounded-2xl p-5 border border-cream-200 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          member.role === "admin"
                            ? "bg-gold-100 text-gold-600"
                            : "bg-forest-50 text-forest-800"
                        }`}
                      >
                        {member.role}
                      </span>
                      <span className="text-xs font-mono text-slate-400">
                        ID #{member.id}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-forest-900">
                      {member.full_name}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1">
                      <Mail className="w-3.5 h-3.5 text-gold-600" />
                      {member.email}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedUserId(String(member.id));
                      setActiveNav("Dashboard");
                      setStatusFilter("All");
                    }}
                    className="mt-5 w-full py-2 px-3 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-xs font-semibold transition-colors"
                  >
                    Inspect {member.full_name.split(" ")[0]}'s Tasks
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <>
              <StatsGrid
                stats={stats}
                activeFilter={statusFilter}
                onSelectFilter={handleSelectFilter}
              />

              <div className="bg-white p-4 rounded-2xl border border-cream-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {filterTabs.map((tab) => (
                    <button
                      key={tab}
                      onClick={() => handleSelectFilter(tab)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        statusFilter === tab
                          ? "bg-forest-800 text-white shadow-xs"
                          : "bg-cream-100 text-slate-600 hover:bg-cream-200"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3 flex-wrap w-full sm:w-auto justify-between sm:justify-end">
                  {/* Admin Person Filter Dropdown */}
                  {isAdmin && (
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-cream-50 px-3 py-2 rounded-xl border border-cream-200">
                      <Users className="w-3.5 h-3.5 text-gold-600" />
                      <select
                        value={selectedUserId}
                        onChange={(e) => setSelectedUserId(e.target.value)}
                        className="bg-transparent font-medium focus:outline-none cursor-pointer"
                      >
                        <option value="">All Team Members</option>
                        {usersList.map((u) => (
                          <option key={u.id} value={u.id}>
                            {u.full_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent font-medium focus:outline-none cursor-pointer"
                  >
                    <option value="created_at">Newest First</option>
                    <option value="priority">Priority (High to Low)</option>
                    <option value="due_date">Due Date</option>
                  </select>

                  <button
                    onClick={() => {
                      setEditingTask(null);
                      setIsTaskModalOpen(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-forest-800 hover:bg-forest-700 text-white text-sm font-semibold shadow-sm transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    Add New Task
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {[1, 2, 3].map((n) => (
                    <div
                      key={n}
                      className="h-44 bg-white border border-cream-200 rounded-2xl animate-pulse"
                    />
                  ))}
                </div>
              ) : tasks.length === 0 ? (
                <div className="bg-white rounded-2xl border border-cream-200 p-12 text-center">
                  <FolderOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-forest-900">No tasks found</h3>
                  <p className="text-sm text-slate-500 mt-1">
                    Create a new task or adjust your filters to get started.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {tasks.map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      isAdmin={isAdmin}
                      onEdit={(t) => {
                        setEditingTask(t);
                        setIsTaskModalOpen(true);
                      }}
                      onDelete={setDeletingTask}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSaveTask}
        initialTask={editingTask}
        loading={submitting}
        isAdmin={isAdmin}
        users={usersList}
        currentUserId={user.id}
      />
      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        taskTitle={deletingTask?.title}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTask(null)}
        loading={submitting}
      />
    </div>
  );
}

