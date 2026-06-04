import React, { useState, useEffect } from 'react';
import {
  Grid, Typography, Box, Card, CardContent,
  Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, Button, Alert,
  Chip, Tooltip, Tabs, Tab
} from '@mui/material';
import {
  AssignmentOutlined, PendingOutlined,
  CheckCircleOutlined, CurrencyRupeeOutlined,
  RefreshOutlined, PaymentOutlined
} from '@mui/icons-material';
import PageLayout from '../../components/PageLayout';
import SummaryCard from '../../components/SummaryCard';
import StatusChip from '../../components/StatusChip';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import ConfirmDialog from '../../components/ConfirmDialog';
import PaymentModal from '../../components/PaymentModal';
import rentalService from '../../services/rentalService';
import paymentService from '../../services/paymentService';
import { useAuth } from '../../context/AuthContext';
import dayjs from 'dayjs';

const FarmerDashboard = () => {
  const { user } = useAuth();

  // ---- State ----
  const [tab, setTab] = useState(0);
  const [requests, setRequests] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const [cancelDialog, setCancelDialog] = useState({
    open: false, requestId: null
  });

  const [paymentModal, setPaymentModal] = useState({
    open: false, rentalRequest: null
  });

  // ---- Fetch Data ----
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [requestData, paymentData] = await Promise.all([
        rentalService.getByFarmer(user.userId),
        paymentService.getFarmerPayments(user.userId),
      ]);
      setRequests(requestData);
      setPayments(paymentData);
    } catch (err) {
      setError('Failed to load your requests.');
    } finally {
      setLoading(false);
    }
  };

  // ---- Helpers ----
  const isPaid = (requestId) => {
    return payments.some(
      p => p.rentalRequestId === requestId &&
        p.status === 'Completed'
    );
  };

  // ---- Handlers ----
  const handleCancelClick = (requestId) => {
    setCancelDialog({ open: true, requestId });
  };

  const handleCancelConfirm = async () => {
    setActionLoading(true);
    try {
      await rentalService.cancel(cancelDialog.requestId);
      setSuccessMsg('Request cancelled successfully.');
      setCancelDialog({ open: false, requestId: null });
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to cancel request.');
    } finally {
      setActionLoading(false);
    }
  };

  // ---- Summary Calculations ----
  const summary = {
    total: requests.length,
    pending: requests.filter(r => r.status === 'Pending').length,
    approved: requests.filter(r => r.status === 'Approved').length,
    active: requests.filter(r => r.status === 'Active').length,
    totalSpent: requests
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
            My Rental Requests
          </Typography>
          <Typography color="text.secondary">
            Welcome back, {user?.fullName}! 👋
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
            title="Total Requests"
            value={summary.total}
            icon={<AssignmentOutlined />}
            color="primary"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Pending"
            value={summary.pending}
            icon={<PendingOutlined />}
            color="warning"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Approved"
            value={summary.approved}
            icon={<CheckCircleOutlined />}
            color="success"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <SummaryCard
            title="Total Spent"
            value={`₹${summary.totalSpent}`}
            icon={<CurrencyRupeeOutlined />}
            color="info"
            subtitle="On completed rentals"
          />
        </Grid>
      </Grid>

      {/* ---- Main Card with Tabs ---- */}
      <Card elevation={2} sx={{ borderRadius: 3 }}>
        <Box borderBottom={1} borderColor="divider">
          <Tabs value={tab} onChange={(e, v) => setTab(v)}>
            <Tab
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  All Requests
                  <Chip label={requests.length} size="small" />
                </Box>
              }
            />
            <Tab
              label={
                <Box display="flex" alignItems="center" gap={1}>
                  Payment History
                  <Chip
                    label={payments.length}
                    size="small"
                    color="success"
                  />
                </Box>
              }
            />
          </Tabs>
        </Box>

        <CardContent>
          {loading ? (
            <LoadingSpinner message="Loading your requests..." />
          ) : (
            <>
              {/* ---- Tab 1: All Requests ---- */}
              {tab === 0 && (
                requests.length === 0 ? (
                  <EmptyState
                    message="You haven't made any rental requests yet"
                    icon={<AssignmentOutlined
                      sx={{ fontSize: 64, color: 'text.disabled' }} />}
                  />
                ) : (
                  <TableContainer component={Paper} elevation={0}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'grey.50' }}>
                          <TableCell><strong>Equipment</strong></TableCell>
                          <TableCell>Start Date</TableCell>
                          <TableCell>End Date</TableCell>
                          <TableCell>Days</TableCell>
                          <TableCell>Total Price</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Owner Note</TableCell>
                          <TableCell>Action</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {requests.map((request) => (
                          <TableRow
                            key={request.id}
                            hover
                            sx={{ '&:last-child td': { border: 0 } }}
                          >
                            {/* Equipment Name */}
                            <TableCell>
                              <Typography fontWeight="bold">
                                {request.equipmentName}
                              </Typography>
                            </TableCell>

                            {/* Start Date */}
                            <TableCell>
                              {dayjs(request.startDate)
                                .format('DD MMM YYYY')}
                            </TableCell>

                            {/* End Date */}
                            <TableCell>
                              {dayjs(request.endDate)
                                .format('DD MMM YYYY')}
                            </TableCell>

                            {/* Days */}
                            <TableCell>
                              <Chip
                                label={`${request.totalDays} days`}
                                size="small"
                                variant="outlined"
                              />
                            </TableCell>

                            {/* Total Price */}
                            <TableCell>
                              <Typography
                                fontWeight="bold"
                                color="success.main"
                              >
                                ₹{request.totalPrice}
                              </Typography>
                            </TableCell>

                            {/* Status */}
                            <TableCell>
                              <StatusChip status={request.status} />
                            </TableCell>

                            {/* Owner Note */}
                            <TableCell>
                              {request.ownerNote ? (
                                <Tooltip title={request.ownerNote}>
                                  <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    sx={{
                                      maxWidth: 120,
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {request.ownerNote}
                                  </Typography>
                                </Tooltip>
                              ) : (
                                <Typography variant="body2"
                                  color="text.disabled">
                                  —
                                </Typography>
                              )}
                            </TableCell>

                            {/* Actions */}
                            <TableCell>
                              <Box display="flex"
                                flexDirection="column" gap={1}>

                                {/* Pay Now — Approved + not paid */}
                                {request.status === 'Approved' &&
                                  !isPaid(request.id) && (
                                  <Button
                                    size="small"
                                    variant="contained"
                                    color="success"
                                    startIcon={<CurrencyRupeeOutlined />}
                                    onClick={() => setPaymentModal({
                                      open: true,
                                      rentalRequest: request
                                    })}
                                  >
                                    Pay Now
                                  </Button>
                                )}

                                {/* Paid Badge */}
                                {isPaid(request.id) && (
                                  <Chip
                                    label="✅ Paid"
                                    size="small"
                                    color="success"
                                    variant="outlined"
                                  />
                                )}

                                {/* Cancel — Pending or Approved + not paid */}
                                {(request.status === 'Pending' ||
                                  (request.status === 'Approved' &&
                                    !isPaid(request.id))) && (
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    color="error"
                                    onClick={() =>
                                      handleCancelClick(request.id)
                                    }
                                  >
                                    Cancel
                                  </Button>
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

              {/* ---- Tab 2: Payment History ---- */}
              {tab === 1 && (
                payments.length === 0 ? (
                  <EmptyState
                    message="No payments made yet"
                    icon={<PaymentOutlined
                      sx={{ fontSize: 64, color: 'text.disabled' }} />}
                  />
                ) : (
                  <TableContainer component={Paper} elevation={0}>
                    <Table>
                      <TableHead>
                        <TableRow sx={{ bgcolor: 'grey.50' }}>
                          <TableCell><strong>Equipment</strong></TableCell>
                          <TableCell>Amount</TableCell>
                          <TableCell>Status</TableCell>
                          <TableCell>Payment ID</TableCell>
                          <TableCell>Paid On</TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {payments.map((payment) => (
                          <TableRow key={payment.id} hover>
                            {/* Equipment */}
                            <TableCell>
                              <Typography fontWeight="bold">
                                {payment.equipmentName}
                              </Typography>
                            </TableCell>

                            {/* Amount */}
                            <TableCell>
                              <Typography
                                fontWeight="bold"
                                color="success.main"
                              >
                                ₹{payment.amount}
                              </Typography>
                            </TableCell>

                            {/* Status */}
                            <TableCell>
                              <Chip
                                label={payment.status}
                                size="small"
                                color={
                                  payment.status === 'Completed'
                                    ? 'success'
                                    : payment.status === 'Failed'
                                    ? 'error'
                                    : 'warning'
                                }
                                variant="outlined"
                              />
                            </TableCell>

                            {/* Payment ID */}
                            <TableCell>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                                sx={{ fontFamily: 'monospace' }}
                              >
                                {payment.razorpayPaymentId
                                  ? payment.razorpayPaymentId
                                      .substring(0, 16) + '...'
                                  : '—'
                                }
                              </Typography>
                            </TableCell>

                            {/* Paid On */}
                            <TableCell>
                              <Typography
                                variant="body2"
                                color="text.secondary"
                              >
                                {payment.paidAt
                                  ? dayjs(payment.paidAt)
                                      .format('DD MMM YYYY hh:mm A')
                                  : '—'
                                }
                              </Typography>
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

      {/* ---- Cancel Confirmation Dialog ---- */}
      <ConfirmDialog
        open={cancelDialog.open}
        title="Cancel Rental Request"
        message="Are you sure you want to cancel this rental request? This action cannot be undone."
        confirmText={actionLoading ? 'Cancelling...' : 'Yes, Cancel'}
        confirmColor="error"
        onConfirm={handleCancelConfirm}
        onCancel={() =>
          setCancelDialog({ open: false, requestId: null })
        }
      />

      {/* ---- Payment Modal ---- */}
      <PaymentModal
        open={paymentModal.open}
        onClose={() =>
          setPaymentModal({ open: false, rentalRequest: null })
        }
        onSuccess={() => {
          setSuccessMsg('Payment successful! 🎉');
          fetchData();
        }}
        rentalRequest={paymentModal.rentalRequest}
        farmerId={user.userId}
      />
    </PageLayout>
  );
};

export default FarmerDashboard;