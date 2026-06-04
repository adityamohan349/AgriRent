import React, { useState, useEffect } from 'react';
import {
  Grid, Typography, Box, Card, CardContent,
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Button, Alert,
  Tabs, Tab, Chip, Avatar, TextField,
  InputAdornment, CircularProgress
} from '@mui/material';
import {
  PeopleOutlined, VerifiedOutlined,
  AgricultureOutlined, AssignmentOutlined,
  RefreshOutlined, SearchOutlined,
  CheckCircleOutlined, PersonOffOutlined
} from '@mui/icons-material';
import PageLayout from '../../components/PageLayout';
import SummaryCard from '../../components/SummaryCard';
import StatusChip from '../../components/StatusChip';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import userService from '../../services/userService';
import dayjs from 'dayjs';

const AdminDashboard = () => {
  const [tab, setTab] = useState(0);
  const [allUsers, setAllUsers] = useState([]);
  const [unverifiedOwners, setUnverifiedOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [verifyDialog, setVerifyDialog] = useState({
    open: false, userId: null, ownerName: ''
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [users, unverified] = await Promise.all([
        userService.getAll(),
        userService.getUnverifiedOwners(),
      ]);
      setAllUsers(users);
      setUnverifiedOwners(unverified);
    } catch (err) {
      setError('Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyClick = (userId, ownerName) => {
    setVerifyDialog({ open: true, userId, ownerName });
  };

  const handleVerifyConfirm = async () => {
    setActionLoading(true);
    try {
      await userService.verifyOwner(verifyDialog.userId);
      setSuccessMsg(
        `${verifyDialog.ownerName} has been verified successfully!`
      );
      setVerifyDialog({ open: false, userId: null, ownerName: '' });
      fetchData();
    } catch (err) {
      setError('Failed to verify owner.');
    } finally {
      setActionLoading(false);
    }
  };

  // Filter users
  const filteredUsers = allUsers.filter(u => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter ? u.role === roleFilter : true;
    return matchesSearch && matchesRole;
  });

  // Summary calculations
  const summary = {
    totalUsers: allUsers.length,
    farmers: allUsers.filter(u => u.role === 'Farmer').length,
    owners: allUsers.filter(u => u.role === 'Owner').length,
    pendingVerification: unverifiedOwners.length,
  };

  // Role chip color
  const getRoleColor = (role) => {
    if (role === 'Farmer') return 'success';
    if (role === 'Owner') return 'warning';
    if (role === 'Admin') return 'error';
    return 'default';
  };

  return (
    <PageLayout>
      {/* Header */}
      <Box display="flex" justifyContent="space-between"
        alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="primary">
            Admin Dashboard
          </Typography>
          <Typography color="text.secondary">
            Platform Control Center 🎛️
          </Typography>
        </Box>
        <Button
          startIcon={<RefreshOutlined />}
          onClick={fetchData}
          variant="outlined"
        >
          Refresh
        </Button>
      </Box>

      {/* Alerts */}
      {successMsg && (
        <Alert severity="success" sx={{ mb: 3 }}
          onClose={() => setSuccessMsg('')}>
          {successMsg}
        </Alert>
      )}
      {error && (
        <Alert severity="error" sx={{ mb: 3 }}
          onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      {/* Summary Cards */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Total Users"
            value={summary.totalUsers}
            icon={<PeopleOutlined />}
            color="primary"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Farmers"
            value={summary.farmers}
            icon={<AgricultureOutlined />}
            color="success"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Equipment Owners"
            value={summary.owners}
            icon={<AssignmentOutlined />}
            color="warning"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Pending Verification"
            value={summary.pendingVerification}
            icon={<VerifiedOutlined />}
            color="error"
            subtitle={
              summary.pendingVerification > 0
                ? 'Needs attention!'
                : 'All verified ✅'
            }
          />
        </Grid>
      </Grid>

      {/* Pending Verification Alert */}
      {summary.pendingVerification > 0 && (
        <Alert
          severity="warning"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => setTab(1)}
            >
              View Now
            </Button>
          }
        >
          <strong>{summary.pendingVerification} owner(s)</strong> are
          waiting for verification. Click "View Now" to verify them.
        </Alert>
      )}

      {/* Main Card with Tabs */}
      <Card elevation={2} sx={{ borderRadius: 3 }}>
        <Box borderBottom={1} borderColor="divider">
          <Tabs value={tab} onChange={(e, v) => setTab(v)}>
            <Tab
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  All Users
                  <Chip label={allUsers.length} size="small" />
                </Box>
              }
            />
            <Tab
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  Pending Verification
                  {unverifiedOwners.length > 0 && (
                    <Chip
                      label={unverifiedOwners.length}
                      size="small"
                      color="error"
                    />
                  )}
                </Box>
              }
            />
          </Tabs>
        </Box>

        <CardContent>
          {loading ? (
            <LoadingSpinner message="Loading admin data..." />
          ) : (
            <>
              {/* Tab 1 — All Users */}
              {tab === 0 && (
                <>
                  {/* Search + Filter */}
                  <Box display="flex" gap={2} mb={3} flexWrap="wrap">
                    <TextField
                      size="small"
                      placeholder="Search by name or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <SearchOutlined fontSize="small" />
                          </InputAdornment>
                        ),
                      }}
                      sx={{ minWidth: 280 }}
                    />
                    <Box display="flex" gap={1}>
                      {['', 'Farmer', 'Owner', 'Admin'].map(role => (
                        <Button
                          key={role}
                          size="small"
                          variant={roleFilter === role
                            ? 'contained' : 'outlined'}
                          onClick={() => setRoleFilter(role)}
                          color={
                            role === 'Farmer' ? 'success' :
                            role === 'Owner' ? 'warning' :
                            role === 'Admin' ? 'error' : 'primary'
                          }
                        >
                          {role || 'All'}
                        </Button>
                      ))}
                    </Box>
                  </Box>

                  {/* Results count */}
                  <Typography variant="body2"
                    color="text.secondary" mb={2}>
                    Showing <strong>{filteredUsers.length}</strong> users
                  </Typography>

                  {filteredUsers.length === 0 ? (
                    <EmptyState message="No users found" />
                  ) : (
                    <TableContainer component={Paper} elevation={0}>
                      <Table>
                        <TableHead>
                          <TableRow sx={{ bgcolor: 'grey.50' }}>
                            <TableCell>User</TableCell>
                            <TableCell>Email</TableCell>
                            <TableCell>Phone</TableCell>
                            <TableCell>Role</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Joined</TableCell>
                            <TableCell>Action</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {filteredUsers.map((u) => (
                            <TableRow key={u.id} hover>
                              <TableCell>
                                <Box display="flex"
                                  alignItems="center" gap={1}>
                                  <Avatar
                                    sx={{
                                      width: 32, height: 32,
                                      bgcolor: `${getRoleColor(u.role)}.main`,
                                      fontSize: 14
                                    }}
                                  >
                                    {u.fullName?.charAt(0).toUpperCase()}
                                  </Avatar>
                                  <Typography fontWeight="bold">
                                    {u.fullName}
                                  </Typography>
                                </Box>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2">
                                  {u.email}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2">
                                  {u.phoneNumber || '—'}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                <Chip
                                  label={u.role}
                                  size="small"
                                  color={getRoleColor(u.role)}
                                  variant="outlined"
                                />
                              </TableCell>
                              <TableCell>
                                {u.role === 'Owner' ? (
                                  u.isVerified ? (
                                    <Chip
                                      icon={<CheckCircleOutlined />}
                                      label="Verified"
                                      size="small"
                                      color="success"
                                      variant="outlined"
                                    />
                                  ) : (
                                    <Chip
                                      icon={<PersonOffOutlined />}
                                      label="Unverified"
                                      size="small"
                                      color="error"
                                      variant="outlined"
                                    />
                                  )
                                ) : (
                                  <Chip
                                    label="Active"
                                    size="small"
                                    color="success"
                                    variant="outlined"
                                  />
                                )}
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2"
                                  color="text.secondary">
                                  {dayjs(u.createdAt)
                                    .format('DD MMM YYYY')}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                {u.role === 'Owner' && !u.isVerified && (
                                  <Button
                                    size="small"
                                    variant="contained"
                                    color="success"
                                    startIcon={<VerifiedOutlined />}
                                    onClick={() =>
                                      handleVerifyClick(u.id, u.fullName)
                                    }
                                  >
                                    Verify
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )}
                </>
              )}

              {/* Tab 2 — Pending Verification */}
              {tab === 1 && (
                unverifiedOwners.length === 0 ? (
                  <EmptyState
                    message="No owners pending verification 🎉"
                    icon={<VerifiedOutlined
                      sx={{ fontSize: 64, color: 'success.main' }} />}
                  />
                ) : (
                  <TableContainer component={Paper} elevation={0}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'grey.50' }}>
                          <TableCell>Owner Name</TableCell>
                          <TableCell>Email</TableCell>
                          <TableCell>Phone</TableCell>
                          <TableCell>Registered On</TableCell>
                          <TableCell>Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {unverifiedOwners.map((owner) => (
                          <TableRow key={owner.id} hover>
                            <TableCell>
                              <Box display="flex"
                                alignItems="center" gap={1}>
                                <Avatar
                                  sx={{
                                    width: 36, height: 36,
                                    bgcolor: 'warning.main'
                                  }}
                                >
                                  {owner.fullName?.charAt(0).toUpperCase()}
                                </Avatar>
                                <Box>
                                  <Typography fontWeight="bold">
                                    {owner.fullName}
                                  </Typography>
                                  <Typography variant="body2"
                                    color="text.secondary">
                                    Equipment Owner
                                  </Typography>
                                </Box>
                              </Box>
                            </TableCell>
                            <TableCell>{owner.email}</TableCell>
                            <TableCell>
                              {owner.phoneNumber || '—'}
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2"
                                color="text.secondary">
                                {dayjs(owner.createdAt)
                                  .format('DD MMM YYYY')}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Button
                                variant="contained"
                                color="success"
                                size="small"
                                startIcon={
                                  actionLoading
                                    ? <CircularProgress
                                        size={14} color="inherit" />
                                    : <VerifiedOutlined />
                                }
                                onClick={() =>
                                  handleVerifyClick(
                                    owner.id, owner.fullName
                                  )
                                }
                                disabled={actionLoading}
                              >
                                Verify Owner
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Verify Confirm Dialog */}
      <ConfirmDialog
        open={verifyDialog.open}
        title="Verify Equipment Owner"
        message={`Are you sure you want to verify "${verifyDialog.ownerName}"? 
          They will be able to list equipment on the platform immediately.`}
        confirmText={
          actionLoading ? 'Verifying...' : 'Yes, Verify Owner'
        }
        confirmColor="success"
        onConfirm={handleVerifyConfirm}
        onCancel={() =>
          setVerifyDialog({ open: false, userId: null, ownerName: '' })
        }
      />
    </PageLayout>
  );
};

export default AdminDashboard;