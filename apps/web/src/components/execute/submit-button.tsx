import { Button } from "../ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTrigger,
} from "../ui/dialog";

export const SubmitButton = () => {
  // Run the code submission mutation

  return (
    <Dialog>
      <DialogTrigger render={<Button>Submit</Button>}></DialogTrigger>
      <DialogContent>
        <DialogHeader>Are you sure</DialogHeader>
        Submit the code for this current module?
        <DialogFooter>
          <DialogClose />
          <Button>Submit</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
