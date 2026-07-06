"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Award, GraduationCap, Stethoscope, Clock } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { Doctor } from "@/types";

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
    >
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-5 p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-6">
          {/* Image / placeholder */}
          <div className="relative h-28 w-28 shrink-0 self-center overflow-hidden rounded-2xl bg-gradient-to-br from-primary/15 to-blue-500/10 ring-2 ring-primary/15 sm:self-auto">
            {doctor.imageUrl ? (
              <Image
                src={doctor.imageUrl}
                alt={doctor.name}
                fill
                sizes="112px"
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-primary">
                <Stethoscope className="h-10 w-10" />
              </div>
            )}
          </div>

          {/* Details */}
          <div className="flex flex-1 flex-col items-center gap-3 text-center sm:items-start sm:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
              <Badge variant="default">{doctor.department}</Badge>
              <Badge variant="secondary">{doctor.designation}</Badge>
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                {doctor.name}
              </h2>
              <p className="mt-0.5 flex items-center justify-center gap-1.5 text-sm text-muted-foreground sm:justify-start">
                <GraduationCap className="h-4 w-4" />
                {doctor.qualification}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground sm:justify-start">
              <span className="flex items-center gap-1.5">
                <Award className="h-4 w-4 text-primary" />
                {doctor.experienceYears}+ years experience
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-primary" />
                {doctor.consultationHours}
              </span>
            </div>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}
