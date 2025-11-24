"use client";

import { useState, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Calculator, TrendingUp, CalendarIcon } from "lucide-react";
import { format, differenceInDays } from "date-fns";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";

const formSchema = z.object({
  deposit: z.coerce.number().positive({ message: "Deposit amount must be positive." }),
  profit: z.coerce.number().positive({ message: "Profit amount must be positive." }),
  duration: z.coerce.number().positive({ message: "Duration must be positive." }).optional(),
  durationUnit: z.enum(["days", "weeks", "months", "years"]),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
}).refine(data => data.duration || (data.startDate && data.endDate), {
  message: "Either duration or both start and end dates must be provided.",
  path: ["duration"],
});


type FormValues = z.infer<typeof formSchema>;

export function AprCalculator() {
  const [apr, setApr] = useState<number | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      deposit: undefined,
      profit: undefined,
      duration: undefined,
      durationUnit: "months",
      startDate: undefined,
      endDate: undefined,
    },
    mode: "onChange",
  });

  const { watch, setValue } = form;
  const startDate = watch("startDate");
  const endDate = watch("endDate");

  useEffect(() => {
    if (startDate && endDate) {
        const days = differenceInDays(endDate, startDate);
        if (days >= 0) {
            setValue("duration", days, { shouldValidate: true });
            setValue("durationUnit", "days", { shouldValidate: true });
        }
    }
  }, [startDate, endDate, setValue]);


  function onSubmit(values: FormValues) {
    const { deposit, profit, duration, durationUnit, startDate, endDate } = values;

    let durationInYears: number;

    if (startDate && endDate) {
        const days = differenceInDays(endDate, startDate);
        durationInYears = days / 365;
    } else if (duration && durationUnit) {
        switch (durationUnit) {
        case "days":
            durationInYears = duration / 365;
            break;
        case "weeks":
            durationInYears = duration / 52;
            break;
        case "months":
            durationInYears = duration / 12;
            break;
        case "years":
            durationInYears = duration;
            break;
        }
    } else {
        setApr(null);
        return;
    }


    if (durationInYears <= 0) {
        setApr(null);
        return;
    }

    const calculatedApr = (profit / deposit) / durationInYears * 100;
    setApr(calculatedApr);
  }

  const isDateRangeSelected = startDate && endDate;

  return (
    <Card className="w-full max-w-lg shadow-2xl">
      <CardHeader>
        <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10">
                <Calculator className="h-6 w-6 text-primary" />
            </div>
            <div>
                <CardTitle className="font-headline text-2xl">APR Calculator</CardTitle>
                <CardDescription>Calculate your Annual Percentage Rate.</CardDescription>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="deposit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount Deposited ($)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 1000" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="profit"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Total Profit ($)</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g., 50" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : e.target.value)} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                    control={form.control}
                    name="startDate"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>Start Date</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                >
                                {field.value ? (
                                    format(field.value, "PPP")
                                ) : (
                                    <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) =>
                                    (endDate && date > endDate) || date > new Date()
                                }
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field }) => (
                        <FormItem className="flex flex-col">
                        <FormLabel>End Date</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                            <FormControl>
                                <Button
                                variant={"outline"}
                                className={cn(
                                    "w-full pl-3 text-left font-normal",
                                    !field.value && "text-muted-foreground"
                                )}
                                >
                                {field.value ? (
                                    format(field.value, "PPP")
                                ) : (
                                    <span>Pick a date</span>
                                )}
                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                </Button>
                            </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={field.value}
                                onSelect={field.onChange}
                                disabled={(date) =>
                                    (startDate && date < startDate) || date > new Date()
                                }
                                initialFocus
                            />
                            </PopoverContent>
                        </Popover>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            </div>
            <div className="relative flex items-center justify-center">
              <Separator className="w-full" />
              <span className="absolute bg-card px-2 text-sm text-muted-foreground">OR</span>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Duration</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        placeholder="e.g., 12" 
                        {...field} 
                        onChange={e => field.onChange(e.target.value === '' ? undefined : e.target.value)}
                        disabled={isDateRangeSelected}
                        />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="durationUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value} disabled={isDateRangeSelected}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Unit" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="days">Days</SelectItem>
                        <SelectItem value="weeks">Weeks</SelectItem>
                        <SelectItem value="months">Months</SelectItem>
                        <SelectItem value="years">Years</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full" disabled={!form.formState.isValid}>
              Calculate APR
            </Button>
          </form>
        </Form>
      </CardContent>
      {apr !== null && (
        <div className="animate-in fade-in-50 zoom-in-95 duration-500">
        <Separator className="mx-6 my-0" />
        <CardFooter className="flex flex-col items-start p-6">
            <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-muted-foreground">
                <TrendingUp className="h-4 w-4" />
                Calculated Result
            </h3>
            <div className="w-full rounded-lg border-2 border-accent bg-accent/10 p-6 text-center">
                <p className="font-headline text-5xl font-bold text-accent-foreground">
                    {apr.toFixed(2)}%
                </p>
                <p className="mt-1 text-sm text-accent-foreground/80">Annual Percentage Rate</p>
            </div>
        </CardFooter>
        </div>
      )}
    </Card>
  );
}
