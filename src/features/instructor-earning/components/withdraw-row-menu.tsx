
"use client";

import { useState } from "react";
import { MoreHorizontal } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { cancelWithdrawal } from "../actions/cancel-withdrawal";

interface WithdrawRowMenuProps {
  withdrawalId: number;
}

export default function WithdrawRowMenu({
  withdrawalId,
}: WithdrawRowMenuProps) {
  const t = useTranslations("instructorEarning.history");
  const queryClient = useQueryClient();

  const [open, setOpen] = useState(false);

  const cancelMutation = useMutation({
    mutationFn: () => cancelWithdrawal(withdrawalId),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["instructor-withdrawals"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["instructor-earnings-summary"],
        }),
      ]);

      setOpen(false);
    },
  });

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={t("options")}
          className="text-gray-500 outline-none hover:text-gray-900"
        >
          <MoreHorizontal size={18} />
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="min-w-40">
          <DropdownMenuItem onSelect={() => setOpen(true)}>
            {t("cancelWithdraw")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel withdrawal?</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel this withdrawal?
            </DialogDescription>
          </DialogHeader>

          {cancelMutation.isError && (
            <p className="text-sm text-red-500">
              {cancelMutation.error.message}
            </p>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={cancelMutation.isPending}
            >
              Close
            </Button>

            <Button
              variant="destructive"
              onClick={() => cancelMutation.mutate()}
              disabled={cancelMutation.isPending}
            >
              {cancelMutation.isPending ? "Canceling..." : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
