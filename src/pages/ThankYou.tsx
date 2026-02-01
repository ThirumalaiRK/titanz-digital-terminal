import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Flame, Phone, MapPin, Instagram, Copy, ArrowRight, MessageSquare } from 'lucide-react';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { supabase } from '@/lib/supabase';
import LoyaltyCapture from '@/components/loyalty/LoyaltyCapture';

const ThankYou = () => {
  const [showLoyalty, setShowLoyalty] = useState(false);
  const [loyaltyEnabled, setLoyaltyEnabled] = useState(false);
  const phoneNumber = '+1 (555) 012-3456';

  useEffect(() => {
    const checkLoyalty = async () => {
      const { data } = await supabase
        .from('store_settings')
        .select('is_loyalty_enabled')
        .single();
      if (data?.is_loyalty_enabled) {
        setLoyaltyEnabled(true);
        // Delay showing loyalty capture for impact
        setTimeout(() => setShowLoyalty(true), 1500);
      }
    };
    checkLoyalty();
  }, []);

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(phoneNumber);
    toast.success('Phone number copied!');
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Background effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-primary/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-accent/5 rounded-full blur-[150px]" />
      </div>

      <main className="pt-16 relative">
        <div className="container mx-auto px-4 py-16 max-w-lg text-center">
          {/* Icon */}
          <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-8 animate-pulse-glow">
            <Flame className="w-10 h-10 text-primary-foreground" />
          </div>

          {/* Heading */}
          <h1 className="font-display font-bold text-4xl md:text-5xl mb-4">
            Thanks for eating
            <br />
            with Titanz!
          </h1>

          <p className="text-muted-foreground mb-10">
            Loved the chicken? Tell your friends or drop us a line below.
          </p>

          {/* Action Buttons */}
          <div className="space-y-4 mb-12">
            <Button className="w-full btn-fire text-primary-foreground py-6 text-lg font-semibold justify-between">
              <div className="flex items-center gap-3">
                <MessageSquare className="w-5 h-5" />
                <span>Chat on WhatsApp</span>
              </div>
              <ArrowRight className="w-5 h-5" />
            </Button>

            <Button
              variant="outline"
              className="w-full py-6 text-lg font-semibold justify-between border-border hover:bg-secondary"
            >
              <div className="flex items-center gap-3">
                <Instagram className="w-5 h-5" />
                <span>Follow @TitanzChicken</span>
              </div>
              <ArrowRight className="w-5 h-5" />
            </Button>

            <Button
              variant="outline"
              onClick={handleCopyPhone}
              className="w-full py-6 text-lg font-semibold justify-between border-border hover:bg-secondary"
            >
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5" />
                <span>{phoneNumber}</span>
              </div>
              <Copy className="w-5 h-5" />
            </Button>
          </div>

          {/* Divider */}
          <div className="border-t border-border pt-8 mb-8">
            <div className="flex items-center justify-center gap-2 text-muted-foreground mb-6">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">123 Street Food Ave, Flavor Town</span>
            </div>

            <div className="text-center">
              <p className="text-sm text-muted-foreground">© 2024 Titanz Fried Chicken.</p>
              <p className="text-sm text-muted-foreground">Made with heat & heart.</p>
            </div>
          </div>

          {/* Order Again */}
          <Link to="/menu">
            <Button variant="ghost" className="text-primary hover:text-primary/80 font-semibold">
              Order Again →
            </Button>
          </Link>
        </div>
      </main>

      {showLoyalty && <LoyaltyCapture onComplete={() => setShowLoyalty(false)} earnedPoints={10} />}
    </div>
  );
};

export default ThankYou;
