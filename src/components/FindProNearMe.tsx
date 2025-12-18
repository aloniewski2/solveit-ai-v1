import { useState } from "react";
import { motion } from "framer-motion";
import { MapPin, Navigation, Loader2, Phone, ChevronRight, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGeolocation } from "@/hooks/useGeolocation";
import { LeadForm } from "@/components/LeadForm";
import type { DiagnosisData } from "@/components/DiagnosisResult";

interface FindProNearMeProps {
  diagnosis: DiagnosisData;
  onClose: () => void;
}

export function FindProNearMe({ diagnosis, onClose }: FindProNearMeProps) {
  const { location, isLoading, getCurrentLocation } = useGeolocation();
  const [manualLocation, setManualLocation] = useState("");
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [searchedLocation, setSearchedLocation] = useState<string | null>(null);

  const handleGetLocation = async () => {
    const loc = await getCurrentLocation();
    if (loc?.displayName) {
      setSearchedLocation(loc.displayName);
      setManualLocation(loc.displayName);
    }
  };

  const handleSearch = () => {
    const locationToUse = manualLocation.trim();
    if (locationToUse) {
      setSearchedLocation(locationToUse);
    }
  };

  const handleConnectWithPro = () => {
    setShowLeadForm(true);
  };

  const getGoogleMapsSearchUrl = () => {
    const query = encodeURIComponent(
      `${diagnosis.category} repair near ${searchedLocation}`
    );
    return `https://www.google.com/maps/search/${query}`;
  };

  const getYelpSearchUrl = () => {
    const query = encodeURIComponent(`${diagnosis.category} repair`);
    const loc = encodeURIComponent(searchedLocation || "");
    return `https://www.yelp.com/search?find_desc=${query}&find_loc=${loc}`;
  };

  if (showLeadForm) {
    return (
      <LeadForm
        diagnosis={{
          ...diagnosis,
        }}
        onClose={() => setShowLeadForm(false)}
        onSuccess={() => {
          setShowLeadForm(false);
          onClose();
        }}
      />
    );
  }

  return (
    <Card className="border-border/50 shadow-elegant p-5">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
            <MapPin className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-foreground">
              Find a Pro Near You
            </h3>
            <p className="text-sm text-muted-foreground mt-1">
              Get help from local professionals for: {diagnosis.title}
            </p>
          </div>
        </div>

        {/* Location Input */}
        <div className="space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                placeholder="Enter city, state or ZIP code"
                value={manualLocation}
                onChange={(e) => setManualLocation(e.target.value)}
                className="pr-10"
              />
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={handleGetLocation}
              disabled={isLoading}
              className="shrink-0"
              title="Use my location"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Navigation className="h-4 w-4" />
              )}
            </Button>
          </div>
          
          {!searchedLocation && (
            <Button
              variant="hero"
              className="w-full"
              onClick={handleSearch}
              disabled={!manualLocation.trim()}
            >
              <MapPin className="h-4 w-4 mr-2" />
              Find Pros Near Me
            </Button>
          )}
        </div>

        {/* Results */}
        {searchedLocation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>Searching near: <strong className="text-foreground">{searchedLocation}</strong></span>
            </div>

            {/* Search Options */}
            <div className="space-y-2">
              <a
                href={getGoogleMapsSearchUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                  <MapPin className="h-5 w-5 text-blue-500" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                    Search on Google Maps
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Find rated professionals nearby
                  </p>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
              </a>

              <a
                href={getYelpSearchUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors group"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10">
                  <span className="text-red-500 font-bold text-sm">Y</span>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                    Search on Yelp
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Read reviews and compare prices
                  </p>
                </div>
                <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary" />
              </a>
            </div>

            {/* Divider */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">or</span>
              </div>
            </div>

            {/* Lead Form CTA */}
            <div className="p-4 rounded-xl bg-primary/5 border border-primary/20">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10">
                  <Phone className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">
                    Get quotes from vetted pros
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Fill out a quick form and professionals will contact you with estimates
                  </p>
                </div>
              </div>
              <Button
                variant="hero"
                className="w-full mt-3"
                onClick={handleConnectWithPro}
              >
                Get Free Quotes
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>

            {/* Cost Hint */}
            <div className="flex items-center justify-center gap-2">
              <Badge variant="secondary" className="text-xs">
                Estimated Pro Cost: {diagnosis.costPro}
              </Badge>
            </div>
          </motion.div>
        )}

        {/* Cancel Button */}
        <Button
          variant="ghost"
          className="w-full"
          onClick={onClose}
        >
          Cancel
        </Button>
      </div>
    </Card>
  );
}
