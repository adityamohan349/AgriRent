import React, { useState, useEffect } from 'react';
import {
  Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, CircularProgress,
  Grid, Typography, Box, Card, CardContent,
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Button, Alert,
  Tabs, Tab, Chip, Tooltip, Switch,
  FormControlLabel
} from '@mui/material';
import {
  AddOutlined, InventoryOutlined,
  PendingOutlined, CheckCircleOutlined,
  RefreshOutlined, AttachMoneyOutlined,
  LockOutlined, CurrencyRupeeOutlined
} from '@mui/icons-material';
import PageLayout from '../../components/PageLayout';
import SummaryCard from '../../components/SummaryCard';
import StatusChip from '../../components/StatusChip';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import AddEquipmentDialog from '../../components/AddEquipmentDialog';
import equipmentService from '../../services/equipmentService';
import rentalService from '../../services/rentalService';
import paymentService from '../../services/paymentService';
import { useAuth } from '../../context/AuthContext';
import dayjs from 'dayjs';

const OwnerDashboard = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState(0);
  const [equipment, setEquipment] = useState([]);
  const [requests, setRequests] = useState([]);
  const [payments, setPayments] = useState([]);  // ← NEW
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [addDialog, setAddDialog] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState({
    open: false, type: '', requestId: null, title: '', message: ''
  });
  const [ownerNote, setOwnerNote] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch equipment, requests and all rental payments
      const [equipData, reqData] = await Promise.all([
        equipmentService.getByOwner(user.userId),
        rentalService.getByOwner(user.userId),
      ]);

      setEquipment(equipData);
      setRequests(reqData);

      // Fetch payment status for each approved/active request
      // We fetch payment for each rental request individually
      const paymentPromises = reqData
        .filter(r =>
          r.status === 'Approved' ||
          r.status === 'Active' ||
          r.status === 'Returned'
        )
        .map(r =>
          paymentService.getByRentalRequest(r.id)
            .catch(() => null) // If no payment found return null
        );

      const paymentResults = await Promise.all(paymentPromises);
      setPayments(paymentResults.filter(p => p !== null));

    } catch (err) {
      setError('Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  // ---- Payment Helpers ----

  // Check if a rental request has been paid
  const isRequestPaid = (requestId) => {
    return payments.some(
      p => p.rentalRequestId === requestId &&
        p.status === 'Completed'
    );
  };

  // Get payment status label for a request
  const getPaymentStatus = (requestId, requestStatus) => {
    if (requestStatus === 'Pending' || requestStatus === 'Rejected' ||
        requestStatus === 'Cancelled') {
      return null; // No payment badge needed
    }

    const paid = isRequestPaid(requestId);

    if (paid) {
      return (
        <Chip
          icon={<CurrencyRupeeOutlined />}
          label="Paid"
          size="small"
          color="success"
          variant="outlined"
        />
      );
    }

    if (requestStatus === 'Approved') {
      return (
        <Chip
          icon={<LockOutlined />}
          label="Awaiting Payment"
          size="small"
          color="warning"
          variant="outlined"
        />
      );
    }

    return null;
  };

  // ---- Handlers ----

  const handleAvailabilityToggle = async (equipId, currentStatus) => {
    try {
      await equipmentService.updateAvailability(equipId, !currentStatus);
      setSuccessMsg('Availability updated successfully.');
      fetchData();
    } catch (err) {
      setError('Failed to update availability.');
    }
  };

  const handleAction = (type, requestId) => {
    const config = {
      approve: {
        title: 'Approve Rental Request',
        message: 'Are you sure you want to approve this request? Equipment will be marked unavailable for the rental period.',
      },
      reject: {
        title: 'Reject Rental Request',
        message: 'Are you sure you want to reject this rental request?',
      },
      active: {
        title: 'Mark as Active',
        message: 'Confirm that the farmer has collected the equipment and rental has started.',
      },
      returned: {
        title: 'Mark as Returned',
        message: 'Confirm that the equipment has been returned. It will be marked available again automatically.',
      },
    };
    setConfirmDialog({
      open: true, type, requestId,
      ...config[type]
    });
  };

  const handleActionConfirm = async () => {
    setActionLoading(true);
    try {
      if (confirmDialog.type === 'approve') {
        await rentalService.approve(confirmDialog.requestId, ownerNote);
        setSuccessMsg('Request approved! Waiting for farmer payment.');
      } else if (confirmDialog.type === 'reject') {
        await rentalService.reject(confirmDialog.requestId, '');
        setSuccessMsg('Request rejected.');
      } else if (confirmDialog.type === 'active') {
        await rentalService.markAsActive(confirmDialog.requestId);
        setSuccessMsg('Rental marked as Active — equipment is in use!');
      } else if (confirmDialog.type === 'returned') {
        await rentalService.markAsReturned(confirmDialog.requestId);
        setSuccessMsg(
          'Equipment marked as Returned — now available for rent again!'
        );
      }
      setConfirmDialog({ open: false, type: '', requestId: null });
      setOwnerNote('');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Action failed.');
    } finally {
      setActionLoading(false);
    }
  };

  // ---- Summary Calculations ----
  const summary = {
    totalEquipment: equipment.length,
    availableEquipment: equipment.filter(e => e.isAvailable).length,
    pendingRequests: requests.filter(r => r.status === 'Pending').length,
    totalEarnings: requests
      .filter(r => r.status === 'Returned')
      .reduce((sum, r) => sum + r.totalPrice, 0),
  };

  return (
    <PageLayout>
      {/* ---- Header ---- */}
      <Box display="flex" justifyContent="space-between"
        alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4" fontWeight="bold" color="primary">
            Owner Dashboard
          </Typography>
          <Typography color="text.secondary">
            Welcome back, {user?.fullName}! 👋
          </Typography>
        </Box>
        <Box display="flex" gap={2}>
          <Button
            startIcon={<RefreshOutlined />}
            onClick={fetchData}
            variant="outlined"
          >
            Refresh
          </Button>
          <Button
            startIcon={<AddOutlined />}
            onClick={() => setAddDialog(true)}
            variant="contained"
            disabled={!user?.isVerified}
          >
            Add Equipment
          </Button>
        </Box>
      </Box>

      {/* ---- Verification Warning ---- */}
      {!user?.isVerified && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          ⏳ <strong>Account Pending Verification</strong> — Your account
          is under review by our admin team. You cannot list equipment
          until your account is verified. This usually takes 24 hours.
        </Alert>
      )}

      {/* ---- Alerts ---- */}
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

      {/* ---- Summary Cards ---- */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Total Equipment"
            value={summary.totalEquipment}
            icon={<InventoryOutlined />}
            color="primary"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Available"
            value={summary.availableEquipment}
            icon={<CheckCircleOutlined />}
            color="success"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Pending Requests"
            value={summary.pendingRequests}
            icon={<PendingOutlined />}
            color="warning"
            subtitle="Needs your attention"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Total Earnings"
            value={`₹${summary.totalEarnings}`}
            icon={<AttachMoneyOutlined />}
            color="info"
            subtitle="From completed rentals"
          />
        </Grid>
      </Grid>

      {/* ---- Tabs ---- */}
      <Card elevation={2} sx={{ borderRadius: 3 }}>
        <Box borderBottom={1} borderColor="divider">
          <Tabs value={tab} onChange={(e, v) => setTab(v)}>
            <Tab
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  My Equipment
                  <Chip label={equipment.length} size="small" />
                </Box>
              }
            />
            <Tab
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  Rental Requests
                  {summary.pendingRequests > 0 && (
                    <Chip
                      label={summary.pendingRequests}
                      size="small"
                      color="warning"
                    />
                  )}
                </Box>
              }
            />
          </Tabs>
        </Box>

        <CardContent>
          {loading ? (
            <LoadingSpinner message="Loading dashboard..." />
          ) : (
            <>
              {/* ---- Tab 1: My Equipment ---- */}
              {tab === 0 && (
                equipment.length === 0 ? (
                  <EmptyState
                    message="You haven't listed any equipment yet"
                    icon={<InventoryOutlined
                      sx={{ fontSize: 64, color: 'text.disabled' }} />}
                  />
                ) : (
                  <TableContainer component={Paper} elevation={0}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'grey.50' }}>
                          <TableCell><strong>Equipment</strong></TableCell>
                          <TableCell>Category</TableCell>
                          <TableCell>Price/Day</TableCell>
                          <TableCell>Location</TableCell>
                          <TableCell>Availability</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {equipment.map((equip) => (
                          <TableRow key={equip.id} hover>
                            <TableCell>
                              <Typography fontWeight="bold">
                                {equip.name}
                              </Typography>
                              <Typography variant="body2"
                                color="text.secondary">
                                {equip.description?.substring(0, 50)}
                                {equip.description?.length > 50 ? '...' : ''}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Chip
                                label={equip.category}
                                size="small"
                                color="primary"
                                variant="outlined"
                              />
                            </TableCell>
                            <TableCell>
                              <Typography
                                fontWeight="bold"
                                color="success.main"
                              >
                                ₹{equip.pricePerDay}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <Typography variant="body2">
                                {equip.district}, {equip.state}
                              </Typography>
                            </TableCell>
                            <TableCell>
                              <FormControlLabel
                                control={
                                  <Switch
                                    checked={equip.isAvailable}
                                    onChange={() =>
                                      handleAvailabilityToggle(
                                        equip.id,
                                        equip.isAvailable
                                      )
                                    }
                                    color="success"
                                  />
                                }
                                label={equip.isAvailable
                                  ? 'Available'
                                  : 'Unavailable'
                                }
                              />
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                )
              )}

              {/* ---- Tab 2: Rental Requests ---- */}
              {tab === 1 && (
                requests.length === 0 ? (
                  <EmptyState
                    message="No rental requests yet"
                    icon={<PendingOutlined
                      sx={{ fontSize: 64, color: 'text.disabled' }} />}
                  />
                ) : (
                  <TableContainer component={Paper} elevation={0}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'grey.50' }}>
                          <TableCell><strong>Farmer</strong></TableCell>
                          <TableCell>Equipment</TableCell>
                          <TableCell>Dates</TableCell>
                          <TableCell>Total</TableCell>
                          <TableCell>Note</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Payment</TableCell>
                          <TableCell>Actions</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {requests.map((req) => (
                          <TableRow key={req.id} hover>
                            {/* Farmer */}
                            <TableCell>
                              <Typography fontWeight="bold">
                                {req.farmerName}
                              </Typography>
                            </TableCell>

                            {/* Equipment */}
                            <TableCell>
                              {req.equipmentName}
                            </TableCell>

                            {/* Dates */}
                            <TableCell>
                              <Typography variant="body2">
                                {dayjs(req.startDate).format('DD MMM')}
                                {' → '}
                                {dayjs(req.endDate).format('DD MMM YYYY')}
                              </Typography>
                              <Chip
                                label={`${req.totalDays} days`}
                                size="small"
                                variant="outlined"
                                sx={{ mt: 0.5 }}
                              />
                            </TableCell>

                            {/* Total */}
                            <TableCell>
                              <Typography
                                fontWeight="bold"
                                color="success.main"
                              >
                                ₹{req.totalPrice}
                              </Typography>
                            </TableCell>

                            {/* Farmer Note */}
                            <TableCell>
                              {req.farmerNote ? (
                                <Tooltip title={req.farmerNote}>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{
                                      maxWidth: 100,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {req.farmerNote}
                                  </Typography>
                                </Tooltip>
                              ) : '—'}
                            </TableCell>

                            {/* Rental Status */}
                            <TableCell>
                              <StatusChip status={req.status} />
                            </TableCell>

                            {/* ---- Payment Status Column ---- */}
                            <TableCell>
                              {getPaymentStatus(req.id, req.status)}
                            </TableCell>

                            {/* ---- Actions ---- */}
                            <TableCell>
                              <Box display="flex" gap={1}
                                flexWrap="wrap" flexDirection="column">

                                {/* Pending — Approve or Reject */}
                                {req.status === 'Pending' && (
                                  <Box display="flex" gap={1}>
                                    <Button
                                      size="small"
                                      variant="contained"
                                      color="success"
                                      onClick={() =>
                                        handleAction('approve', req.id)
                                      }
                                    >
                                      Approve
                                    </Button>
                                    <Button
                                      size="small"
                                      variant="outlined"
                                      color="error"
                                      onClick={() =>
                                        handleAction('reject', req.id)
                                      }
                                    >
                                      Reject
                                    </Button>
                                  </Box>
                                )}

                                {/* Approved — Mark Active ONLY if paid */}
                                {req.status === 'Approved' && (
                                  isRequestPaid(req.id) ? (
                                    <Button
                                      size="small"
                                      variant="contained"
                                      color="info"
                                      onClick={() =>
                                        handleAction('active', req.id)
                                      }
                                    >
                                      Mark Active
                                    </Button>
                                  ) : (
                                    <Tooltip title="Waiting for farmer to complete payment before you can mark as active">
                                      <span>
                                        <Button
                                          size="small"
                                          variant="contained"
                                          color="info"
                                          disabled
                                          startIcon={<LockOutlined />}
                                        >
                                          Mark Active
                                        </Button>
                                      </span>
                                    </Tooltip>
                                  )
                                )}

                                {/* Active — Mark as Returned */}
                                {req.status === 'Active' && (
                                  <Button
                                    size="small"
                                    variant="contained"
                                    color="secondary"
                                    onClick={() =>
                                      handleAction('returned', req.id)
                                    }
                                  >
                                    Mark Returned
                                  </Button>
                                )}

                                {/* Returned — Completed */}
                                {req.status === 'Returned' && (
                                  <Chip
                                    label="✅ Completed"
                                    size="small"
                                    color="success"
                                    variant="outlined"
                                  />
                                )}

                                {/* Rejected / Cancelled */}
                                {(req.status === 'Rejected' ||
                                  req.status === 'Cancelled') && (
                                  <Typography variant="body2"
                                    color="text.disabled">
                                    —
                                  </Typography>
                                )}
                              </Box>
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

      {/* ---- Add Equipment Dialog ---- */}
      <AddEquipmentDialog
        open={addDialog}
        onClose={() => setAddDialog(false)}
        onSuccess={() => {
          setSuccessMsg('Equipment added successfully!');
          fetchData();
        }}
      />

      {/* ---- Approve Dialog — with note ---- */}
      <Dialog
        open={confirmDialog.open && confirmDialog.type === 'approve'}
        onClose={() => {
          setConfirmDialog({ open: false, type: '', requestId: null });
          setOwnerNote('');
        }}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle>
          <CheckCircleOutlined
            color="success"
            sx={{ mr: 1, verticalAlign: 'middle' }}
          />
          Approve Rental Request
        </DialogTitle>
        <DialogContent dividers>
          <Typography color="text.secondary" mb={2}>
            Are you sure you want to approve this request?
            Equipment will be marked unavailable for the rental period.
            The farmer will need to complete payment before you can
            mark it as active.
          </Typography>
          <TextField
            fullWidth
            label="Note to Farmer (optional)"
            placeholder="E.g. Please collect by 8am..."
            value={ownerNote}
            onChange={(e) => setOwnerNote(e.target.value)}
            multiline
            rows={3}
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, gap: 1 }}>
          <Button
            onClick={() => {
              setConfirmDialog({
                open: false, type: '', requestId: null
              });
              setOwnerNote('');
            }}
            variant="outlined"
            fullWidth
          >
            Cancel
          </Button>
          <Button
            onClick={handleActionConfirm}
            variant="contained"
            color="success"
            fullWidth
            disabled={actionLoading}
          >
            {actionLoading
              ? <CircularProgress size={20} color="inherit" />
              : 'Yes, Approve'
            }
          </Button>
        </DialogActions>
      </Dialog>

      {/* ---- Reject Dialog ---- */}
      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.type === 'reject'}
        title="Reject Rental Request"
        message="Are you sure you want to reject this rental request?"
        confirmText="Yes, Reject"
        confirmColor="error"
        onConfirm={handleActionConfirm}
        onCancel={() => setConfirmDialog({
          open: false, type: '', requestId: null
        })}
      />

      {/* ---- Mark Active Dialog ---- */}
      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.type === 'active'}
        title="Mark as Active"
        message="Confirm that the farmer has collected the equipment and rental has started."
        confirmText="Yes, Mark Active"
        confirmColor="info"
        onConfirm={handleActionConfirm}
        onCancel={() => setConfirmDialog({
          open: false, type: '', requestId: null
        })}
      />

      {/* ---- Mark Returned Dialog ---- */}
      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.type === 'returned'}
        title="Mark as Returned"
        message="Confirm equipment has been returned. It will be marked available again automatically."
        confirmText="Yes, Mark Returned"
        confirmColor="secondary"
        onConfirm={handleActionConfirm}
        onCancel={() => setConfirmDialog({
          open: false, type: '', requestId: null
        })}
      />
    </PageLayout>
  );
};

export default OwnerDashboard;