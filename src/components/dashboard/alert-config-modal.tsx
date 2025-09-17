'use client';

import { useState, useTransition } from 'react';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import type { Sensor, SensorDataPoint } from '@/lib/types';
import { getAIThresholdSuggestions } from '@/app/actions';
import { Loader2, Wand2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface AlertConfigModalProps {
  sensor: Sensor | null;
  sensorData: SensorDataPoint[];
  isOpen: boolean;
  onClose: () => void;
  onSave: (sensorId: string, thresholds: { lower: number | null, upper: number | null }) => void;
}

const formSchema = z.object({
  lowerThreshold: z.coerce.number().optional().nullable(),
  upperThreshold: z.coerce.number().optional().nullable(),
});

export function AlertConfigModal({
  sensor,
  sensorData,
  isOpen,
  onClose,
  onSave,
}: AlertConfigModalProps) {
  const [isPending, startTransition] = useTransition();
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    values: {
      lowerThreshold: sensor?.thresholds.lower,
      upperThreshold: sensor?.thresholds.upper,
    },
  });

  const handleGetSuggestion = () => {
    if (!sensor) return;
    setAiSuggestion(null);
    startTransition(async () => {
      try {
        const result = await getAIThresholdSuggestions(sensor, sensorData);
        form.setValue('lowerThreshold', result.suggestedLowerThreshold);
        form.setValue('upperThreshold', result.suggestedUpperThreshold);
        setAiSuggestion(result.explanation);
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description:
            error instanceof Error ? error.message : 'An unknown error occurred.',
        });
      }
    });
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!sensor) return;
    onSave(sensor.id, { lower: values.lowerThreshold ?? null, upper: values.upperThreshold ?? null });
    toast({
        title: 'Thresholds saved',
        description: `New alert thresholds for ${sensor.name} have been saved.`,
    })
    onClose();
  };

  if (!sensor) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Configure Alerts for {sensor.name}</DialogTitle>
          <DialogDescription>
            Set the upper and lower thresholds to trigger alerts.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid gap-4 py-4">
              <FormField
                control={form.control}
                name="upperThreshold"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Upper Threshold ({sensor.unit})</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="lowerThreshold"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lower Threshold ({sensor.unit})</FormLabel>
                    <FormControl>
                        <Input type="number" {...field} value={field.value ?? ''} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {aiSuggestion && (
              <Card className="bg-muted/50">
                <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <Wand2 className="w-4 h-4 text-primary" />
                        AI Suggestion
                    </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{aiSuggestion}</p>
                </CardContent>
              </Card>
            )}

            <DialogFooter className="gap-2 sm:justify-between">
                <Button
                type="button"
                variant="outline"
                onClick={handleGetSuggestion}
                disabled={isPending}
              >
                {isPending ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand2 className="mr-2 h-4 w-4" />
                )}
                Get AI Suggestion
              </Button>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
