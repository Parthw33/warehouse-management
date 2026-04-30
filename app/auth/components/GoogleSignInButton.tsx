'use client';

import { Button } from '@/components/ui/button';
import { GoogleIcon } from '@/components/icons/GoogleIcon';

interface GoogleSignInButtonProps {
  onClick: () => void;
  text: string;
}

export function GoogleSignInButton({ onClick, text }: GoogleSignInButtonProps) {
  return (
    <Button onClick={onClick} variant="outline" className="w-full h-11">
      <GoogleIcon className="h-5 w-5 mr-2" />
      {text}
    </Button>
  );
}
