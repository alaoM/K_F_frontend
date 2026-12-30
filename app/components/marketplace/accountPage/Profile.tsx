'use client'

import { Camera, Loader2, MapPin, Save, User } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useAuth } from '@/context/AuthContext'
import { useApi } from '@/hooks/useApi'
import { toast } from 'react-toastify'
import Image from 'next/image'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '@/lib/queryKeys'
import { NIGERIA_STATES, getLgasForState } from '@/lib/nigeriaLocations'

type ProfileForm = {
  fullName: string
  email: string
  phoneNumber: string
  address: string
  shippingState: string
  shippingLga: string
  shippingZipCode: string
  userAvatar: string
}

const GeneralSettings = ({ user }: { user: any }) => {
  const { refreshUserData } = useAuth()
  const fetcher = useApi()
  const queryClient = useQueryClient()

  const [uploading, setUploading] = useState(false)
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  const fileInputRef = React.useRef<HTMLInputElement>(null)

  const profileForm = useForm<ProfileForm>({
    defaultValues: {
      fullName: '',
      email: '',
      phoneNumber: '',
      address: '',
      shippingState: '',
      shippingLga: '',
      shippingZipCode: '',
      userAvatar: '',
    },
  })

  const selectedState = profileForm.watch('shippingState')
  const availableLgas = getLgasForState(selectedState)

  // Populate form from user data
  useEffect(() => {
    if (!user) return

    profileForm.reset({
      fullName: user.fullName ?? '',
      email: user.email ?? '',
      phoneNumber: user.phoneNumber ? String(user.phoneNumber) : '',
      address: user.address ?? '',
      shippingState: user.shippingState ?? '',
      shippingLga: user.shippingLga ?? '',
      shippingZipCode: user.shippingZipCode ?? '',
      userAvatar: user.userAvatar ?? '',
    })
  }, [user, profileForm])

  const updateProfileMutation = useMutation({
    mutationFn: async (payload: any) => {
      return fetcher('/api/users/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    },
    onSuccess: () => {
      toast.success('Profile & shipping address updated')
      refreshUserData()
      queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
    },
    onError: (err: any) => {
      toast.error(err?.message || 'Failed to update profile')
    },
  })

  const loadingProfile = updateProfileMutation.isPending

  const updateProfile = (data: ProfileForm) => {
    const locationSummary = [data.shippingLga, data.shippingState].filter(Boolean).join(', ')
    const payload = {
      fullName: data.fullName,
      email: data.email,
      phoneNumber: data.phoneNumber ? String(data.phoneNumber) : undefined,
      address: data.address,
      shippingState: data.shippingState,
      shippingLga: data.shippingLga,
      shippingZipCode: data.shippingZipCode,
      ...(locationSummary ? { location: locationSummary } : {}),
      userAvatar: data.userAvatar,
    }
    updateProfileMutation.mutate(payload)
  }

  const avatarSrc = avatarPreview ?? user?.userAvatar ?? null

  return (
    <div className="space-y-6">
      <form onSubmit={profileForm.handleSubmit(updateProfile)} className="bg-white p-4 sm:p-6 rounded-xl space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-4">
          <div>
            <h3 className="font-black text-sm uppercase tracking-wider text-[#111111]">
              My Settings &amp; Profile
            </h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Keep your personal details and default shipping address up to date for faster checkout.
            </p>
          </div>

          <button
            type="submit"
            disabled={loadingProfile}
            className="flex items-center justify-center gap-2 bg-[#042972] hover:bg-[#f6c947] hover:text-[#111111] text-white text-xs font-black uppercase tracking-wider px-5 py-2.5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
          >
            <Save size={14} />
            {loadingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </div>

        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="relative group">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl border-2 border-gray-300 bg-gray-50 flex items-center justify-center overflow-hidden relative">
              {avatarSrc ? (
                <Image unoptimized fill src={avatarSrc} className="object-cover" alt="Avatar" />
              ) : (
                <User size={40} className="text-gray-400" />
              )}
              {uploading && (
                <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                  <Loader2 className="animate-spin" />
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute -bottom-1 -right-1 bg-[#042972] text-[#f6c947] p-2 rounded-lg shadow-md hover:bg-[#031F56] transition-all cursor-pointer"
              aria-label="Upload profile photo"
            >
              <Camera size={14} />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              hidden
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return

                try {
                  setUploading(true)
                  const fd = new FormData()
                  fd.append('file', file)

                  const res = await fetch('/api/upload/upload-single-image', {
                    method: 'POST',
                    body: fd,
                  }).then((r) => r.json())

                  if (!res?.url) throw new Error()

                  setAvatarPreview(res.url)
                  profileForm.setValue('userAvatar', res.url)
                } catch {
                  toast.error('Upload failed')
                } finally {
                  setUploading(false)
                }
              }}
            />
          </div>
          <div className="text-xs text-gray-500">
            <p className="font-bold text-[#111111] uppercase">Profile Photo</p>
            <p className="mt-0.5 text-[11px]">JPG, PNG or WebP. Max 5MB.</p>
          </div>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Full Name" placeholder="Enter your full name" register={profileForm.register('fullName')} />
          <Input label="Email" placeholder="you@example.com" register={profileForm.register('email')} />
          <Input label="Phone Number" placeholder="+234 800 000 0000" register={profileForm.register('phoneNumber')} />
        </div>

        {/* Shipping Address Section */}
        <div className="pt-4 border-t border-gray-200 space-y-4">
          <div className="flex items-center gap-2">
            <MapPin size={16} className="text-[#042972]" />
            <h4 className="font-black text-xs uppercase tracking-wider text-[#111111]">
              Shipping Address
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* State Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                State
              </label>
              <select
                value={selectedState}
                onChange={(e) => {
                  const nextState = e.target.value
                  profileForm.setValue('shippingState', nextState)
                  const nextLgas = getLgasForState(nextState)
                  if (!nextLgas.includes(profileForm.getValues('shippingLga'))) {
                    profileForm.setValue('shippingLga', '')
                  }
                }}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-xs bg-white outline-none focus:border-[#042972]"
              >
                <option value="">Select State</option>
                {NIGERIA_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            {/* LGA Select */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
                Local Government Area (LGA)
              </label>
              <select
                {...profileForm.register('shippingLga')}
                disabled={!selectedState}
                className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-xs bg-white outline-none focus:border-[#042972] disabled:bg-gray-100 disabled:text-gray-400"
              >
                <option value="">
                  {selectedState ? 'Select LGA' : 'Choose a State first'}
                </option>
                {availableLgas.map((lga) => (
                  <option key={lga} value={lga}>
                    {lga}
                  </option>
                ))}
              </select>
            </div>

            {/* Zip / Postal Code */}
            <Input
              label="Zip / Postal Code"
              placeholder="e.g. 100001"
              register={profileForm.register('shippingZipCode')}
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-700">
              Street Address &amp; Landmark
            </label>
            <textarea
              {...profileForm.register('address')}
              rows={3}
              placeholder="House number, street name, estate, or nearest landmark"
              className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-xs outline-none focus:border-[#042972] resize-none"
            />
          </div>
        </div>
      </form>
    </div>
  )
}

export default GeneralSettings

const Input = ({ label, placeholder, register }: any) => (
  <div className="space-y-1.5">
    <label className="text-xs font-bold uppercase tracking-wider text-gray-700">{label}</label>
    <input
      {...register}
      placeholder={placeholder}
      className="w-full border border-gray-300 rounded-lg px-3.5 py-2.5 text-xs outline-none focus:border-[#042972]"
    />
  </div>
)
