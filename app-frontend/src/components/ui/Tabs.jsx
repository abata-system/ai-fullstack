import * as TabsPrimitive from "@radix-ui/react-tabs";

export const Tabs = TabsPrimitive.Root;

export function TabsList({ className = "", ...props }) {
  return (
    <TabsPrimitive.List
      className={`flex justify-between gap-2 ${className}`}
      {...props}
    />
  );
}

export function TabsTrigger({ className = "", ...props }) {
  return (
    <TabsPrimitive.Trigger
      className={`cursor-pointer border-b-2 border-transparent pb-1.5 text-xs font-semibold text-abata-ink transition-colors hover:text-abata-orange data-[state=active]:border-abata-orange data-[state=active]:text-abata-orange ${className}`}
      {...props}
    />
  );
}
