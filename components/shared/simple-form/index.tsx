"use client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitHandler, useForm } from "react-hook-form";

import { z } from "zod";

// ③ Define your validation schema
//    Every field lives here — no rules needed in register()
const loginSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

interface formTypes {
  orderNo: number;
  customerName: string;
  mobileNo: string;
  email: string;
}
const SimpleForm = () => {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<formTypes>({
    defaultValues: {
      orderNo: new Date().valueOf(),
      customerName: "",
      mobileNo: "",
      email: "",
    },
  });

  const onSubmit: SubmitHandler<formTypes> = async (data) => {
    await new Promise((r) => setTimeout(r, 1500)); // simulate API call
    console.log("Submitted:", data);
  };

  return (
    <div className="max-w-125 mx-auto">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Order No:</Label>
            <Input type="text" {...register("orderNo")} />
          </div>
          <div className="space-y-1.5">
            <Label>Mobile No:</Label>
            <Input type="text" {...register("mobileNo")} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label>Customer Name:</Label>
            <Input type="text" {...register("customerName")} />
          </div>
          <div className="space-y-1.5">
            <Label>Email:</Label>
            <Input type="email" {...register("email")} />
          </div>
        </div>

        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Register"}
        </Button>
      </form>
    </div>
  );
};

export default SimpleForm;
