import { Instagram, Twitter, MapPin, Flame } from 'lucide-react';
import { forwardRef } from 'react';

const Footer = forwardRef<HTMLElement>((_, ref) => {
  return (
    <footer className="bg-card border-t border-border">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Find the Cart */}
          <div>
            <h3 className="font-display font-bold text-lg mb-4">FIND THE CART</h3>
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary mt-1" />
              <div>
                <p className="font-medium">Downtown Night Market</p>
                <p className="text-sm text-muted-foreground">Stall #42, Main St & 4th Ave</p>
                <p className="text-sm text-primary mt-1 flex items-center gap-1">
                  <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                  Open Now
                </p>
              </div>
            </div>
          </div>

          {/* Hours */}
          <div>
            <h3 className="font-display font-bold text-lg mb-4">HOURS</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Mon - Thu</span>
                <span className="text-accent">6:00 PM - 12:00 AM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fri - Sat</span>
                <span className="text-accent">6:00 PM - 3:00 AM</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Sun</span>
                <span className="text-muted-foreground">Closed</span>
              </div>
            </div>
          </div>

          {/* Connect */}
          <div>
            <h3 className="font-display font-bold text-lg mb-4">CONNECT</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Follow for secret menu drops and location updates.
            </p>
            <div className="flex gap-4">
              <a
                href="#"
                className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center hover:bg-secondary/80 transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center hover:bg-secondary/80 transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <Flame className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-sm text-muted-foreground">
              © 2024 Titanz Fried Chicken. All rights reserved.
            </span>
          </div>
          <div className="flex gap-6 text-sm">
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="text-muted-foreground hover:text-foreground transition-colors">
              Terms of Service
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
});

Footer.displayName = 'Footer';

export default Footer;
