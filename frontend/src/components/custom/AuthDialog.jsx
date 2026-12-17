import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import AuthExperience from "@/components/custom/AuthExperience";
import { useAuth } from "@/context/auth-context";

function AuthDialog() {
  const { openAuthDialog, setOpenAuthDialog } = useAuth();

  return (
    <Dialog open={openAuthDialog} onOpenChange={setOpenAuthDialog}>
      <DialogContent className="p-0 overflow-hidden w-[calc(100%-2rem)] sm:max-w-[920px] max-h-[92vh] overflow-y-auto rounded-3xl sm:rounded-3xl border border-border/80 bg-card shadow-2xl gap-0 [&>button]:h-8 [&>button]:w-8 [&>button]:rounded-full [&>button]:flex [&>button]:items-center [&>button]:justify-center [&>button]:bg-background/85 [&>button]:backdrop-blur-md [&>button]:border [&>button]:border-border/70 [&>button]:text-foreground [&>button]:opacity-90 [&>button]:hover:opacity-100 [&>button]:right-3.5 [&>button]:top-3.5 [&>button]:z-30">
        <DialogTitle className="sr-only">
          Sign in or create a PLANEXA account
        </DialogTitle>
        <DialogDescription className="sr-only">
          Continue with your email and password or Google account.
        </DialogDescription>
        <AuthExperience variant="modal" />
      </DialogContent>
    </Dialog>
  );
}

export default AuthDialog;
