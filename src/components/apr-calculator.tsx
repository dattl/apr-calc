"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Calculator, TrendingUp } from "lucide-react";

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

const formSchema = z.object({
  deposit: z.coerce.number().positive({ message: "Deposit amount must be positive." }),
  profit: z.coerce.number().positive({ message: "Profit amount must be positive." }),
  duration: z.coerce.number().positive({ message: "Duration must be positive." }),
  durationUnit: z.enum(["days", "weeks", "months", "years"]),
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
    },
    mode: "onChange",
  });

  function onSubmit(values: FormValues) {
    const { deposit, profit, duration, durationUnit } = values;

    let durationInYears: number;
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

    if (durationInYears <= 0) {
        setApr(null);
        return;
    }

    const calculatedApr = (profit / deposit) / durationInYears * 100;
    setApr(calculatedApr);
  }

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
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem className="sm:col-span-2">
                    <FormLabel>Duration</FormLabel>
                    <FormControl>
                      <Input type="number" placeholder="e.g., 12" {...field} onChange={e => field.onChange(e.target.value === '' ? undefined : e.target.value)} />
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
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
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
