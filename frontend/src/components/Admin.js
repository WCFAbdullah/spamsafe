import React, { useState, useEffect } from "react";
import { usersAPI } from "../services/api";
import {
  UsersIcon,
  ShieldCheckIcon,
  ChartBarIcon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  MagnifyingGlassIcon,
} from "@heroicons/react/24/outline";

const Admin = () => {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [permissions, setPermissions] = useState([]);
  const [stats, setStats] = useState(null);
  const [filters, setFilters] = useState({
    status: "",
    role: "",
    search: "",
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
  });

  useEffect(() => {
    fetchAdminData();
  }, [activeTab, pagination.page, filters]);

  const fetchAdminData = async () => {
    try {
      setLoading(true);

      if (activeTab === "overview") {
        const [statsResponse, usersResponse] = await Promise.all([
          usersAPI.getStats(),
          usersAPI.getAll({ page: 1, limit: 5 }),
        ]);
        setStats(statsResponse.data);
        setUsers(usersResponse.data.users || []);
      } else if (activeTab === "users") {
        const params = {
          page: pagination.page,
          limit: pagination.limit,
          ...filters,
        };
        const response = await usersAPI.getAll(params);
        setUsers(response.data.users || []);
        setPagination((prev) => ({
          ...prev,
          total: response.data.total || 0,
        }));
      } else if (activeTab === "roles") {
        const [rolesResponse, permissionsResponse] = await Promise.all([
          usersAPI.getRoles(),
          usersAPI.getPermissions(),
        ]);
        setRoles(rolesResponse.data || []);
        setPermissions(permissionsResponse.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch admin data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  };

  const handleUserStatusChange = async (userId, newStatus) => {
    try {
      await usersAPI.update(userId, { status: newStatus });
      fetchAdminData();
    } catch (error) {
      console.error("Failed to update user status:", error);
    }
  };

  const handleUserDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }

    try {
      await usersAPI.delete(userId);
      fetchAdminData();
    } catch (error) {
      console.error("Failed to delete user:", error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active":
        return "text-success-600 bg-success-100";
      case "Inactive":
        return "text-gray-600 bg-gray-100";
      case "Suspended":
        return "text-danger-600 bg-danger-100";
      default:
        return "text-gray-600 bg-gray-100";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Active":
        return <CheckCircleIcon className="h-5 w-5 text-success-600" />;
      case "Inactive":
        return <ClockIcon className="h-5 w-5 text-gray-400" />;
      case "Suspended":
        return <ExclamationTriangleIcon className="h-5 w-5 text-danger-600" />;
      default:
        return <ClockIcon className="h-5 w-5 text-gray-400" />;
    }
  };

  const tabs = [
    { id: "overview", name: "Overview", icon: ChartBarIcon },
    { id: "users", name: "Users", icon: UsersIcon },
    { id: "roles", name: "Roles & Permissions", icon: ShieldCheckIcon },
  ];

  const totalPages = Math.ceil(pagination.total / pagination.limit);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Admin Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Manage users, roles, permissions, and monitor system statistics.
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-200">
        <div className="border-b border-gray-200 dark:border-gray-700">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                  activeTab === tab.id
                    ? "border-primary-500 text-primary-600 dark:text-primary-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-600"
                }`}
              >
                <tab.icon className="h-4 w-4 mr-2" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="loading-spinner"></div>
            </div>
          ) : (
            <>
              {/* Overview Tab */}
              {activeTab === "overview" && stats && (
                <div className="space-y-6">
                  {/* Statistics Cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <UsersIcon className="h-6 w-6 text-primary-600" />
                        </div>
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Total Users
                          </p>
                          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                            {stats.total_users || 0}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <CheckCircleIcon className="h-6 w-6 text-success-600" />
                        </div>
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Active Users
                          </p>
                          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                            {stats.active_users || 0}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <ExclamationTriangleIcon className="h-6 w-6 text-danger-600" />
                        </div>
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Suspended Users
                          </p>
                          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                            {stats.suspended_users || 0}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <ShieldCheckIcon className="h-6 w-6 text-warning-600" />
                        </div>
                        <div className="ml-4">
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Total Roles
                          </p>
                          <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                            {stats.total_roles || 0}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Recent Users */}
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                        Recent Users
                      </h3>
                    </div>
                    <div className="overflow-hidden">
                      {users.length > 0 ? (
                        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                          {users.map((user) => (
                            <li key={user.id} className="px-6 py-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-3">
                                  <div className="flex-shrink-0">
                                    <div className="h-8 w-8 bg-primary-600 rounded-full flex items-center justify-center">
                                      <span className="text-white text-sm font-medium">
                                        {user.username?.charAt(0).toUpperCase()}
                                      </span>
                                    </div>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                      {user.username}
                                    </p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                      {user.email}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <span
                                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                      user.status
                                    )}`}
                                  >
                                    {user.status}
                                  </span>
                                  <span className="text-sm text-gray-500 dark:text-gray-400">
                                    {new Date(
                                      user.created_at
                                    ).toLocaleDateString()}
                                  </span>
                                </div>
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <div className="px-6 py-8 text-center">
                          <UsersIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                            No users found
                          </h3>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Users Tab */}
              {activeTab === "users" && (
                <div className="space-y-6">
                  {/* Filters */}
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 transition-colors duration-200">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                        User Management
                      </h2>
                      <button className="btn-primary flex items-center">
                        <PlusIcon className="h-4 w-4 mr-2" />
                        Add User
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Search
                        </label>
                        <div className="relative">
                          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-gray-500" />
                          <input
                            type="text"
                            value={filters.search}
                            onChange={(e) =>
                              handleFilterChange("search", e.target.value)
                            }
                            className="pl-10 w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:focus:ring-primary-400 dark:focus:border-primary-400"
                            placeholder="Search users..."
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Status
                        </label>
                        <select
                          value={filters.status}
                          onChange={(e) =>
                            handleFilterChange("status", e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:focus:ring-primary-400 dark:focus:border-primary-400"
                        >
                          <option value="">All Status</option>
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                          <option value="Suspended">Suspended</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Role
                        </label>
                        <select
                          value={filters.role}
                          onChange={(e) =>
                            handleFilterChange("role", e.target.value)
                          }
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:focus:ring-primary-400 dark:focus:border-primary-400"
                        >
                          <option value="">All Roles</option>
                          {roles.map((role) => (
                            <option key={role.id} value={role.role_name}>
                              {role.role_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* Users List */}
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 transition-colors duration-200">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                        Users ({pagination.total})
                      </h3>
                    </div>

                    <div className="overflow-hidden">
                      {users.length > 0 ? (
                        <>
                          <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                            {users.map((user) => (
                              <li key={user.id} className="px-6 py-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-3">
                                    <div className="flex-shrink-0">
                                      {getStatusIcon(user.status)}
                                    </div>
                                    <div>
                                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                                        {user.username}
                                      </p>
                                      <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {user.email}
                                      </p>
                                      <div className="flex items-center space-x-2 mt-1">
                                        <span
                                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(
                                            user.status
                                          )}`}
                                        >
                                          {user.status}
                                        </span>
                                        {user.roles &&
                                          user.roles.map((role) => (
                                            <span
                                              key={role.id}
                                              className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                                            >
                                              {role.role_name}
                                            </span>
                                          ))}
                                      </div>
                                    </div>
                                  </div>
                                  <div className="flex items-center space-x-2">
                                    <button
                                      onClick={() =>
                                        handleUserStatusChange(
                                          user.id,
                                          user.status === "Active"
                                            ? "Suspended"
                                            : "Active"
                                        )
                                      }
                                      className={`text-sm font-medium ${
                                        user.status === "Active"
                                          ? "text-danger-600 hover:text-danger-500 dark:text-danger-400 dark:hover:text-danger-300"
                                          : "text-success-600 hover:text-success-500 dark:text-success-400 dark:hover:text-success-300"
                                      }`}
                                    >
                                      {user.status === "Active"
                                        ? "Suspend"
                                        : "Activate"}
                                    </button>
                                    <button className="text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300 text-sm font-medium">
                                      <PencilIcon className="h-4 w-4" />
                                    </button>
                                    <button
                                      onClick={() => handleUserDelete(user.id)}
                                      className="text-danger-600 hover:text-danger-500 dark:text-danger-400 dark:hover:text-danger-300 text-sm font-medium"
                                    >
                                      <TrashIcon className="h-4 w-4" />
                                    </button>
                                  </div>
                                </div>
                              </li>
                            ))}
                          </ul>

                          {/* Pagination */}
                          {totalPages > 1 && (
                            <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-700">
                              <div className="flex items-center justify-between">
                                <div className="text-sm text-gray-700 dark:text-gray-300">
                                  Showing{" "}
                                  {(pagination.page - 1) * pagination.limit + 1}{" "}
                                  to{" "}
                                  {Math.min(
                                    pagination.page * pagination.limit,
                                    pagination.total
                                  )}{" "}
                                  of {pagination.total} results
                                </div>
                                <div className="flex items-center space-x-2">
                                  <button
                                    onClick={() =>
                                      setPagination((prev) => ({
                                        ...prev,
                                        page: prev.page - 1,
                                      }))
                                    }
                                    disabled={pagination.page === 1}
                                    className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600"
                                  >
                                    Previous
                                  </button>
                                  <span className="text-sm text-gray-700 dark:text-gray-300">
                                    Page {pagination.page} of {totalPages}
                                  </span>
                                  <button
                                    onClick={() =>
                                      setPagination((prev) => ({
                                        ...prev,
                                        page: prev.page + 1,
                                      }))
                                    }
                                    disabled={pagination.page === totalPages}
                                    className="px-3 py-1 text-sm border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-600"
                                  >
                                    Next
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="px-6 py-8 text-center">
                          <UsersIcon className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                            No users found
                          </h3>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Roles Tab */}
              {activeTab === "roles" && (
                <div className="space-y-6">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-lg font-medium text-gray-900 dark:text-white">
                        Roles & Permissions
                      </h2>
                      <button className="btn-primary flex items-center">
                        <PlusIcon className="h-4 w-4 mr-2" />
                        Add Role
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Roles */}
                      <div>
                        <h3 className="text-md font-medium text-gray-900 mb-4">
                          Roles
                        </h3>
                        <div className="space-y-3">
                          {roles.map((role) => (
                            <div
                              key={role.id}
                              className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                            >
                              <div>
                                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                                  {role.role_name}
                                </h4>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {role.description}
                                </p>
                                <span className="text-xs text-gray-400 dark:text-gray-400">
                                  {role.module}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <button className="text-primary-600 hover:text-primary-500 text-sm">
                                  <PencilIcon className="h-4 w-4" />
                                </button>
                                <button className="text-danger-600 hover:text-danger-500 text-sm">
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Permissions */}
                      <div>
                        <h3 className="text-md font-medium text-gray-900 mb-4">
                          Permissions
                        </h3>
                        <div className="space-y-3">
                          {permissions.map((permission) => (
                            <div
                              key={permission.id}
                              className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                            >
                              <div>
                                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                                  {permission.permission_name}
                                </h4>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                  {permission.description}
                                </p>
                                <span className="text-xs text-gray-400 dark:text-gray-400">
                                  {permission.module}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <button className="text-primary-600 hover:text-primary-500 text-sm">
                                  <PencilIcon className="h-4 w-4" />
                                </button>
                                <button className="text-danger-600 hover:text-danger-500 text-sm">
                                  <TrashIcon className="h-4 w-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Admin;
