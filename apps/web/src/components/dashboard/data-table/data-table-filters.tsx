import { Button } from "#/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "#/components/ui/popover";
import { RadioGroup, RadioGroupItem } from "#/components/ui/radio-group";
import { Label } from "#/components/ui/label";
import { Separator } from "#/components/ui/separator";
import { Filter, RotateCcw } from "lucide-react";

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterDefinition {
  id: string;
  label: string;
  options: FilterOption[];
  defaultValue?: string;
}

export type FilterValues = Record<string, string | number | undefined>;

interface DataTableFilterProps {
  filters: FilterDefinition[];
  value: FilterValues;
  onChange: (id: string, value: string | undefined) => void;
  onReset?: () => void;
}

export function DataTableFilter({
  filters,
  value,
  onChange,
  onReset,
}: DataTableFilterProps) {
  const activeCount = filters.filter(
    (filter) =>
      (value[filter.id] ?? filter.defaultValue ?? "") !==
      (filter.defaultValue ?? ""),
  ).length;

  const handleReset = () => {
    onReset?.();

    if (!onReset) {
      filters.forEach((filter) => {
        onChange(filter.id, filter.defaultValue);
      });
    }
  };

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button variant="outline" size="sm" className="gap-2">
            <Filter className="size-4" />
            Filters
            {activeCount > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                {activeCount}
              </span>
            )}
          </Button>
        }
      />

      <PopoverContent align="end" className="w-72 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="text-sm font-medium">Filters</h4>
            <p className="text-xs text-muted-foreground">Refine your results</p>
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="h-8 gap-1.5 text-xs"
            onClick={handleReset}
          >
            <RotateCcw className="size-3.5" />
            Reset
          </Button>
        </div>

        <Separator />

        <div className="space-y-5">
          {filters.map((filter) => (
            <div key={filter.id} className="space-y-3">
              <h5 className="text-sm font-medium">{filter.label}</h5>

              <RadioGroup
                value={value[filter.id] ?? filter.defaultValue ?? ""}
                onValueChange={(nextValue) =>
                  onChange(filter.id, nextValue || undefined)
                }
                className="gap-2"
              >
                {filter.options.map((option) => {
                  const optionId = `${filter.id}-${option.value || "all"}`;

                  return (
                    <div key={option.value} className="flex items-center gap-2">
                      <RadioGroupItem id={optionId} value={option.value} />
                      <Label
                        htmlFor={optionId}
                        className="cursor-pointer text-sm font-normal"
                      >
                        {option.label}
                      </Label>
                    </div>
                  );
                })}
              </RadioGroup>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
