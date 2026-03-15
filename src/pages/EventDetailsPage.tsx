import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { PublicLayout } from '@/components/layouts/PublicLayout';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getEvent, createBooking } from '@/db/api';
import type { EventWithOrganizer } from '@/types';
import { Calendar, MapPin, DollarSign, Ticket, User, CreditCard, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import { toast } from 'sonner';
import QRCodeDataUrl from '@/components/ui/qrcodedataurl';

export default function EventDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventWithOrganizer | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingDialogOpen, setBookingDialogOpen] = useState(false);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [successDialogOpen, setSuccessDialogOpen] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [processing, setProcessing] = useState(false);
  const [bookingId, setBookingId] = useState('');

  useEffect(() => {
    if (id) {
      loadEvent();
    }
  }, [id]);

  const loadEvent = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      const data = await getEvent(id);
      setEvent(data);
    } catch (error) {
      toast.error('Failed to load event');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getTicketProgress = () => {
    if (!event) return 0;
    return ((event.total_tickets - event.available_tickets) / event.total_tickets) * 100;
  };

  const handleBookingSubmit = () => {
    if (!user) {
      toast.error('Please sign in to book tickets');
      navigate('/login', { state: { from: `/events/${id}` } });
      return;
    }

    if (quantity < 1 || quantity > (event?.available_tickets || 0)) {
      toast.error('Invalid quantity');
      return;
    }

    setBookingDialogOpen(false);
    setPaymentDialogOpen(true);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!cardNumber || !cardExpiry || !cardCvc) {
      toast.error('Please fill in all payment details');
      return;
    }

    if (!event || !user) return;

    try {
      setProcessing(true);
      
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Create booking
      const booking = await createBooking(
        {
          event_id: event.id,
          quantity,
          total_price: event.price * quantity,
        },
        user.id
      );

      setBookingId(booking.booking_id);
      setPaymentDialogOpen(false);
      setSuccessDialogOpen(true);
      loadEvent(); // Refresh event data
    } catch (error: any) {
      toast.error(error.message || 'Failed to complete booking');
      console.error(error);
    } finally {
      setProcessing(false);
    }
  };

  const handleSuccessClose = () => {
    setSuccessDialogOpen(false);
    navigate('/dashboard');
  };

  if (loading) {
    return (
      <PublicLayout>
        <div className="container py-8">
          <Card>
            <Skeleton className="h-96 w-full bg-muted" />
            <CardHeader>
              <Skeleton className="h-8 w-3/4 bg-muted" />
              <Skeleton className="h-4 w-1/2 bg-muted" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-4 w-full bg-muted" />
            </CardContent>
          </Card>
        </div>
      </PublicLayout>
    );
  }

  if (!event) {
    return (
      <PublicLayout>
        <div className="container py-8">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground mb-4">Event not found</p>
              <Button asChild>
                <Link to="/">Back to Home</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <div className="container py-8">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Event Details */}
          <div className="lg:col-span-2">
            <Card className="overflow-hidden">
              <div className="relative h-96 bg-muted">
                {event.image_url ? (
                  <img src={event.image_url} alt={event.title} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <Calendar className="h-24 w-24 text-muted-foreground" />
                  </div>
                )}
                <Badge className="absolute top-4 right-4 capitalize text-lg px-4 py-2">
                  {event.category}
                </Badge>
              </div>
              <CardHeader>
                <CardTitle className="text-3xl">{event.title}</CardTitle>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>Organized by {event.organizer.username}</span>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-2">About This Event</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{event.description}</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="flex items-center gap-3">
                    <Calendar className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Date & Time</p>
                      <p className="font-semibold">{format(new Date(event.event_date), 'PPP')}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <MapPin className="h-5 w-5 text-primary" />
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="font-semibold">{event.location}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle>Book Tickets</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-2xl font-bold">₹{event.price}</span>
                  <span className="text-sm text-muted-foreground">per ticket</span>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1">
                      <Ticket className="h-4 w-4" />
                      Tickets Remaining
                    </span>
                    <span className="font-semibold">
                      {event.available_tickets}/{event.total_tickets}
                    </span>
                  </div>
                  <Progress value={getTicketProgress()} className="h-2" />
                </div>

                <Dialog open={bookingDialogOpen} onOpenChange={setBookingDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full" size="lg" disabled={event.available_tickets === 0}>
                      {event.available_tickets === 0 ? 'Sold Out' : 'Book Now'}
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Select Quantity</DialogTitle>
                      <DialogDescription>
                        How many tickets would you like to book?
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="quantity">Number of Tickets</Label>
                        <Input
                          id="quantity"
                          type="number"
                          min="1"
                          max={event.available_tickets}
                          value={quantity}
                          onChange={(e) => setQuantity(Number.parseInt(e.target.value))}
                        />
                      </div>
                      <div className="flex items-center justify-between text-lg font-semibold">
                        <span>Total:</span>
                        <span>₹{(event.price * quantity).toFixed(2)}</span>
                      </div>
                    </div>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setBookingDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleBookingSubmit}>
                        Proceed to Payment
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>

                {/* Payment Dialog */}
                <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Payment Details</DialogTitle>
                      <DialogDescription>
                        Enter your payment information to complete the booking
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handlePaymentSubmit}>
                      <div className="space-y-4 py-4">
                        <div className="space-y-2">
                          <Label htmlFor="cardNumber">Card Number</Label>
                          <div className="relative">
                            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="cardNumber"
                              placeholder="1234 5678 9012 3456"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              className="pl-10"
                              maxLength={19}
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="cardExpiry">Expiry Date</Label>
                            <Input
                              id="cardExpiry"
                              placeholder="MM/YY"
                              value={cardExpiry}
                              onChange={(e) => setCardExpiry(e.target.value)}
                              maxLength={5}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="cardCvc">CVC</Label>
                            <Input
                              id="cardCvc"
                              placeholder="123"
                              value={cardCvc}
                              onChange={(e) => setCardCvc(e.target.value)}
                              maxLength={3}
                            />
                          </div>
                        </div>
                        <div className="flex items-center justify-between text-lg font-semibold pt-4 border-t">
                          <span>Total Amount:</span>
                          <span>₹{(event.price * quantity).toFixed(2)}</span>
                        </div>
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setPaymentDialogOpen(false)}
                          disabled={processing}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                          {processing ? 'Processing...' : 'Complete Payment'}
                        </Button>
                      </DialogFooter>
                    </form>
                  </DialogContent>
                </Dialog>

                {/* Success Dialog */}
                <Dialog open={successDialogOpen} onOpenChange={setSuccessDialogOpen}>
                  <DialogContent>
                    <DialogHeader>
                      <div className="flex justify-center mb-4">
                        <CheckCircle className="h-16 w-16 text-primary" />
                      </div>
                      <DialogTitle className="text-center">Booking Confirmed!</DialogTitle>
                      <DialogDescription className="text-center">
                        Your tickets have been successfully booked
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-2">Booking ID</p>
                        <p className="text-lg font-mono font-semibold">{bookingId}</p>
                      </div>
                      <div className="flex justify-center">
                        <QRCodeDataUrl text={bookingId} width={200} />
                      </div>
                      <p className="text-sm text-center text-muted-foreground">
                        Show this QR code at the event entrance
                      </p>
                    </div>
                    <DialogFooter>
                      <Button onClick={handleSuccessClose} className="w-full">
                        View My Bookings
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}
