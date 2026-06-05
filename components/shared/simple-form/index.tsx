"use client";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";

interface formTypes {
  orderNo: number;
  customerName: string;
  mobileNo: string;
  email: string;
}
const SimpleForm = () => {
  const { register, handleSubmit } = useForm<formTypes>({
    defaultValues: {
      orderNo: new Date().valueOf(),
      customerName: "",
      mobileNo: "",
      email: "",
    },
  });

  const onSubmit = (data: formTypes) => {
    console.log("Data", data);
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
      </form>
    </div>
  );
};

export default SimpleForm;
