import React from "react";
import { User, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { MALAYSIA_STATES } from "@/lib/malaysiaDistricts";

export default function ProfileStep({
  user,
  nickname, setNickname,
  gender, setGender,
  dateOfBirth, setDateOfBirth,
  country, setCountry,
  state, setState,
  profilePictureUrl, setProfilePictureUrl,
  phoneNumber, setPhoneNumber,
  uploading,
  handleFileUpload
}) {
  const isParentOrTeacher = user?.app_role === "parent" || user?.app_role === "teacher";

  return (
    <motion.div
      initial={{ opacity: 0, x: 16 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -16 }}
      className="space-y-5"
    >
      {/* Profile Picture */}
      <div className="space-y-2">
        <Label className="text-xs font-semibold text-[#3C544B]">Gambar Profil (Pilihan)</Label>
        <div className="flex items-center gap-4">
          {profilePictureUrl ? (
            <div className="relative">
              <img
                src={profilePictureUrl}
                alt="Profil"
                className="w-16 h-16 rounded-2xl object-cover border border-[#133E30]"
              />
              <button
                type="button"
                onClick={() => setProfilePictureUrl("")}
                className="absolute -top-2 -right-2 p-1 rounded-full bg-rose-600 text-white hover:bg-rose-700"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-[#EDF4F0] border border-[#D4E2DA] flex items-center justify-center shrink-0">
              <User className="w-7 h-7 text-[#133E30]" />
            </div>
          )}
          <div className="flex-1">
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={uploading}
              className="hidden"
              id="profile-upload"
            />
            <Label htmlFor="profile-upload" className="cursor-pointer inline-block">
              <Button
                variant="outline"
                type="button"
                asChild
                disabled={uploading}
                className="rounded-xl border-[#DEE3D8] text-[#133E30] hover:bg-[#EDF4F0] text-xs h-9"
              >
                <span>
                  <Upload className="w-3.5 h-3.5 mr-2" />
                  {uploading ? "Memuat naik..." : "Muat Naik Foto"}
                </span>
              </Button>
            </Label>
            <p className="text-[11px] text-[#586D65] mt-1">Format JPG/PNG, maksimum 5MB</p>
          </div>
        </div>
      </div>

      {/* Basic Info */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="nickname" className="text-xs font-semibold text-[#3C544B]">
            Nama Panggilan / Paparan {isParentOrTeacher ? "*" : "(Pilihan)"}
          </Label>
          <Input
            id="nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder={isParentOrTeacher ? "Contoh: Puan Aisyah / Encik Amir" : "Nama panggilan anda"}
            className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm focus-visible:ring-[#133E30]"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="gender" className="text-xs font-semibold text-[#3C544B]">Jantina</Label>
          <Select value={gender} onValueChange={setGender}>
            <SelectTrigger className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
              <SelectValue placeholder="Pilih" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Lelaki</SelectItem>
              <SelectItem value="female">Perempuan</SelectItem>
              <SelectItem value="other">Lain-lain</SelectItem>
              <SelectItem value="prefer_not_to_say">Tidak mahu nyatakan</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="dob" className="text-xs font-semibold text-[#3C544B]">
            Tarikh Lahir {user?.app_role === "student" ? "*" : "(Pilihan)"}
          </Label>
          <Input
            id="dob"
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm focus-visible:ring-[#133E30]"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="country" className="text-xs font-semibold text-[#3C544B]">Negara</Label>
          <Input
            id="country"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            disabled
            className="h-10 rounded-xl bg-[#EDF4F0]/60 border-[#DEE3D8] text-sm text-[#586D65]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="state" className="text-xs font-semibold text-[#3C544B]">Negeri</Label>
          <Select value={state} onValueChange={setState}>
            <SelectTrigger className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm">
              <SelectValue placeholder="Pilih negeri anda" />
            </SelectTrigger>
            <SelectContent>
              {MALAYSIA_STATES.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isParentOrTeacher && (
          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-xs font-semibold text-[#3C544B]">
              Nombor Telefon (Pilihan)
            </Label>
            <Input
              id="phone"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="+60 12-345 6789"
              className="h-10 rounded-xl bg-[#F7F8F4] border-[#DEE3D8] text-sm focus-visible:ring-[#133E30]"
            />
          </div>
        )}
      </div>
    </motion.div>
  );
}