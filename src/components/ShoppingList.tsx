import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  ShoppingCart, 
  ExternalLink, 
  Check, 
  Plus,
  Package,
  Store,
  Copy,
  CheckCheck
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

interface ShoppingListProps {
  tools: string[];
  category: string;
  problemTitle: string;
}

const RETAILERS = [
  {
    id: "amazon",
    name: "Amazon",
    icon: Package,
    color: "bg-orange-500/10 text-orange-600",
    getUrl: (query: string) => 
      `https://www.amazon.com/s?k=${encodeURIComponent(query)}`,
  },
  {
    id: "homedepot",
    name: "Home Depot",
    icon: Store,
    color: "bg-orange-600/10 text-orange-700",
    getUrl: (query: string) => 
      `https://www.homedepot.com/s/${encodeURIComponent(query)}`,
  },
  {
    id: "lowes",
    name: "Lowe's",
    icon: Store,
    color: "bg-blue-600/10 text-blue-700",
    getUrl: (query: string) => 
      `https://www.lowes.com/search?searchTerm=${encodeURIComponent(query)}`,
  },
];

export function ShoppingList({ tools, category, problemTitle }: ShoppingListProps) {
  const [checkedItems, setCheckedItems] = useState<Set<number>>(() => {
    const saved = localStorage.getItem(`shopping-${problemTitle}`);
    return saved ? new Set(JSON.parse(saved)) : new Set();
  });
  const [copied, setCopied] = useState(false);

  const toggleItem = (index: number) => {
    setCheckedItems((prev) => {
      const next = new Set(prev);
      if (next.has(index)) {
        next.delete(index);
      } else {
        next.add(index);
      }
      localStorage.setItem(`shopping-${problemTitle}`, JSON.stringify([...next]));
      return next;
    });
  };

  const copyList = () => {
    const listText = tools
      .map((tool, i) => `${checkedItems.has(i) ? "✓" : "○"} ${tool}`)
      .join("\n");
    navigator.clipboard.writeText(`Shopping List for: ${problemTitle}\n\n${listText}`);
    setCopied(true);
    toast.success("Shopping list copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  const uncheckedCount = tools.length - checkedItems.size;

  if (!tools || tools.length === 0) {
    return null;
  }

  return (
    <Card className="border-border p-5">
      <div className="flex items-start gap-3 mb-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
          <ShoppingCart className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between">
            <h3 className="font-display font-semibold text-foreground">
              Shopping List
            </h3>
            <Button
              variant="ghost"
              size="sm"
              onClick={copyList}
              className="text-xs"
            >
              {copied ? (
                <CheckCheck className="h-4 w-4 mr-1 text-success" />
              ) : (
                <Copy className="h-4 w-4 mr-1" />
              )}
              {copied ? "Copied!" : "Copy"}
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {uncheckedCount === 0 
              ? "You have everything you need!" 
              : `${uncheckedCount} item${uncheckedCount > 1 ? "s" : ""} needed`}
          </p>
        </div>
      </div>

      {/* Tools List */}
      <div className="space-y-2 mb-4">
        {tools.map((tool, index) => {
          const isChecked = checkedItems.has(index);
          return (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl transition-all",
                isChecked 
                  ? "bg-success/10 border border-success/20" 
                  : "bg-muted/30 hover:bg-muted/50"
              )}
            >
              <Checkbox
                checked={isChecked}
                onCheckedChange={() => toggleItem(index)}
                className="data-[state=checked]:bg-success data-[state=checked]:border-success"
              />
              <span className={cn(
                "flex-1 text-sm transition-all",
                isChecked && "line-through text-muted-foreground"
              )}>
                {tool}
              </span>
              
              {/* Quick Shop Links */}
              <AnimatePresence>
                {!isChecked && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="flex gap-1"
                  >
                    {RETAILERS.slice(0, 2).map((retailer) => (
                      <a
                        key={retailer.id}
                        href={retailer.getUrl(tool)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "flex h-7 w-7 items-center justify-center rounded-lg transition-all hover:scale-110",
                          retailer.color
                        )}
                        title={`Search on ${retailer.name}`}
                      >
                        <retailer.icon className="h-3.5 w-3.5" />
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </div>

      {/* Shop All Buttons */}
      <div className="space-y-2">
        <p className="text-xs text-muted-foreground text-center mb-2">
          Shop all items at once
        </p>
        <div className="grid grid-cols-3 gap-2">
          {RETAILERS.map((retailer) => {
            const searchQuery = tools.join(" ");
            return (
              <a
                key={retailer.id}
                href={retailer.getUrl(searchQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  "flex flex-col items-center gap-1.5 p-3 rounded-xl transition-all hover:scale-[1.02]",
                  retailer.color
                )}
              >
                <retailer.icon className="h-5 w-5" />
                <span className="text-xs font-medium">{retailer.name}</span>
              </a>
            );
          })}
        </div>
      </div>

      {/* Tip */}
      <div className="mt-4 p-3 rounded-lg bg-muted/30 border border-border">
        <p className="text-xs text-muted-foreground">
          💡 <strong>Tip:</strong> Check what you already have at home before purchasing. 
          Click items to mark them as owned.
        </p>
      </div>
    </Card>
  );
}
