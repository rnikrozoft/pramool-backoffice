"use client";

import { FormEvent, useEffect, useState } from "react";
import { adminApi, type PlatformSettings } from "@/app/lib/api";

function SettingField({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-sm font-medium text-slate-800">{label}</span>
      <p className="text-sm text-slate-500">{hint}</p>
      <div className="pt-1">{children}</div>
    </label>
  );
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<PlatformSettings | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    adminApi.platformSettings().then(setSettings).catch(() => setSettings(null));
  }, []);

  async function onSave(e: FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setMsg("");
    try {
      await adminApi.updatePlatformSettings(settings);
      setMsg("บันทึกแล้ว");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "บันทึกไม่สำเร็จ");
    }
  }

  async function testNotify() {
    try {
      await adminApi.testNotification();
      setMsg("ส่งทดสอบแล้ว (ตรวจ Slack)");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "ส่งไม่สำเร็จ");
    }
  }

  if (!settings) return <div className="text-slate-500">กำลังโหลด...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-brand-900">ตั้งค่าแพลตฟอร์ม</h1>
        <p className="mt-1 max-w-3xl text-sm text-slate-500">
          นโยบายธุรกิจ (ค่าธรรมเนียม ระยะเวลา escrow ฯลฯ) บันทึกใน DB — auction/wallet service อ่านจาก{" "}
          <code className="text-xs">platform_settings</code> (cache ~1 นาที) หลังกดบันทึก ไม่ต้อง restart
        </p>
        <div className="mt-3 max-w-3xl rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          <p className="font-medium">บังคับ config จาก DB</p>
          <p className="mt-1">
            auction-service และ wallet-service จะ <strong>ไม่ start</strong> ถ้าไม่มีแถว{" "}
            <code className="text-xs">listing</code>, <code className="text-xs">fees</code>,{" "}
            <code className="text-xs">fulfillment</code> ครบ — ไม่มี default ใน code
          </p>
          <p className="mt-2 text-rose-800">
            env เหลือแค่รหัสลับ / infra: <code className="text-xs">DATABASE_*</code>,{" "}
            <code className="text-xs">JWT_SECRET</code>, <code className="text-xs">OMISE_SECRET_KEY</code>, CORS, PORT
          </p>
        </div>
      </div>

      <form onSubmit={onSave} className="card max-w-3xl space-y-8">
        <section className="space-y-4">
          <div>
            <h2 className="font-semibold text-brand-900">การจัดส่ง / escrow</h2>
            <p className="mt-1 text-sm text-slate-500">
              กำหนดเวลาที่ระบบ (หรือแอดมิน) ใช้ตัดสินเมื่อผู้ขายไม่ส่งของ หรือผู้ซื้อไม่กดยืนยันรับ
            </p>
          </div>
          <SettingField
            label="กำหนดส่งของ (วัน)"
            hint="หลังปิดประมูล ผู้ขายต้องบันทึกจัดส่งภายในกี่วัน — เกินกำหนดระบบคืน escrow ให้ผู้ซื้ออัตโนมัติ (แอดมินขยายกำหนดได้เป็นรายรายการ)"
          >
            <input
              type="number"
              min={1}
              max={90}
              className="input w-full max-w-xs"
              value={settings.fulfillment.seller_ship_deadline_days ?? 7}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  fulfillment: { ...settings.fulfillment, seller_ship_deadline_days: Number(e.target.value) },
                })
              }
            />
          </SettingField>
          <SettingField
            label="ยืนยันรับของอัตโนมัติ (วัน)"
            hint="หลังผู้ขายบันทึกจัดส่งแล้ว ถ้าผู้ซื้อไม่กดรับภายในกี่วัน ระบบปลด escrow ให้ผู้ขายอัตโนมัติ"
          >
            <input
              type="number"
              min={1}
              max={90}
              className="input w-full max-w-xs"
              value={settings.fulfillment.escrow_auto_confirm_days ?? 7}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  fulfillment: { ...settings.fulfillment, escrow_auto_confirm_days: Number(e.target.value) },
                })
              }
            />
          </SettingField>
        </section>

        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div>
            <h2 className="font-semibold text-brand-900">ส่วนแบ่งเมื่อปิดประมูลสำเร็จ (escrow)</h2>
            <p className="mt-1 text-sm text-slate-500">
              ใช้จริงเมื่อปิดขายสำเร็จ, แสดงใน wallet/fees, และเมื่อแอดมินบังคับโอนในข้อพิพาท
            </p>
          </div>
          <SettingField
            label="ผู้ขายได้ (%) — ปิดตามเวลา → แพลตฟอร์ม 25%"
            hint="ใส่ 75 = ผู้ขายได้ 75% ของยอดชนะ แพลตฟอร์มได้ 25% (ตรงกับ terms ปกติ)"
          >
            <input
              type="number"
              min={0}
              max={100}
              className="input w-full max-w-xs"
              value={settings.fees.seller_keep_normal_pct ?? 75}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  fees: { ...settings.fees, seller_keep_normal_pct: Number(e.target.value) },
                })
              }
            />
          </SettingField>
          <SettingField
            label="ผู้ขายได้ (%) — ปิดก่อนเวลา → แพลตฟอร์ม 30%"
            hint="ใส่ 70 = ผู้ขายได้ 70% แพลตฟอร์มได้ 30% (เมื่อผู้ขายกดปิดประมูลก่อนหมดเวลา)"
          >
            <input
              type="number"
              min={0}
              max={100}
              className="input w-full max-w-xs"
              value={settings.fees.seller_keep_early_pct ?? 70}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  fees: { ...settings.fees, seller_keep_early_pct: Number(e.target.value) },
                })
              }
            />
          </SettingField>
          <SettingField
            label="ถอนเครดิตขั้นต่ำ (บาท)"
            hint="จำนวนเครดิตขั้นต่ำที่ผู้ใช้ขอถอนได้ต่อครั้ง — wallet-service อ่านจาก DB"
          >
            <input
              type="number"
              min={1}
              className="input w-full max-w-xs"
              value={settings.fees.min_withdraw_credit_thb ?? 100}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  fees: { ...settings.fees, min_withdraw_credit_thb: Number(e.target.value) },
                })
              }
            />
          </SettingField>
          <SettingField
            label="ค่าโอนธนาคาร Omise ต่อครั้ง (บาท)"
            hint="หักจากยอดถอน — เงินที่โอนเข้าบัญชีผู้ใช้ = เครดิตที่หัก − ค่านี้"
          >
            <input
              type="number"
              min={0}
              className="input w-full max-w-xs"
              value={settings.fees.omise_transfer_fee_thb ?? ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  fees: { ...settings.fees, omise_transfer_fee_thb: Number(e.target.value) },
                })
              }
            />
          </SettingField>
          <SettingField
            label="เติมเงิน PromptPay ขั้นต่ำ (บาท)"
            hint="ยอดชำระ QR ขั้นต่ำต่อครั้ง — ใช้ validate ตอน topup"
          >
            <input
              type="number"
              min={1}
              className="input w-full max-w-xs"
              value={settings.fees.min_topup_gross_thb ?? ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  fees: { ...settings.fees, min_topup_gross_thb: Number(e.target.value) },
                })
              }
            />
          </SettingField>
          <SettingField
            label="อัตราค่าธรรมเนียม PromptPay (ppm)"
            hint="17655 ≈ 1.7655% (Omise 1.65% + VAT) — ใช้คำนวณเครดิตสุทธิหลังหัก fee ตอนเติมเงิน"
          >
            <input
              type="number"
              min={1}
              className="input w-full max-w-xs"
              value={settings.fees.omise_promptpay_fee_ppm ?? ""}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  fees: { ...settings.fees, omise_promptpay_fee_ppm: Number(e.target.value) },
                })
              }
            />
          </SettingField>
        </section>

        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div>
            <h2 className="font-semibold text-brand-900">ตอนสร้างประมูล (โพส)</h2>
            <p className="mt-1 text-sm text-slate-500">
              auction-service อ่านจาก DB — ใช้จริงตอนสร้างประมูลและตอนหักค่าเกินระยะ/ต่ออายุ
            </p>
          </div>
          <SettingField
            label="ราคาเริ่มต้นขั้นต่ำ (บาท)"
            hint="มัดจำประกาศ = ราคาเริ่มต้น (หักเครดิตทันทีตอนโพส คืนเมื่อปิดขายสำเร็จหรือไม่มีผู้บิด)"
          >
            <input
              type="number"
              min={1}
              className="input w-full max-w-xs"
              value={settings.listing?.min_start_price_thb ?? 100}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  listing: { ...settings.listing, min_start_price_thb: Number(e.target.value) },
                })
              }
            />
          </SettingField>
          <SettingField
            label="มัดจำตัวเลือก «ยกเลิกบิดได้» (บาท)"
            hint="hold แยกจากมัดจำ 10% ตอนเผยแพร่ — คืนเมื่อไม่มีผู้บิด · ไม่คืนเมื่อมีผู้ชนะ · ริบเมื่อไม่ส่งของ"
          >
            <input
              type="number"
              min={0}
              className="input w-full max-w-xs"
              value={settings.listing?.bid_cancel_option_fee_thb ?? 1}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  listing: { ...settings.listing, bid_cancel_option_fee_thb: Number(e.target.value) },
                })
              }
            />
          </SettingField>
          <SettingField
            label="ระยะประมูลฟรี (วัน)"
            hint="นับจากเวลาเผยแพร่ — เกินช่วงนี้จะมีค่าธรรมเนียมเพิ่มเมื่อปิดขายสำเร็จ (ไม่หักตอนโพส)"
          >
            <input
              type="number"
              min={1}
              max={30}
              className="input w-full max-w-xs"
              value={settings.listing?.free_listing_duration_days ?? 2}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  listing: { ...settings.listing, free_listing_duration_days: Number(e.target.value) },
                })
              }
            />
          </SettingField>
          <SettingField
            label="ค่าเกินระยะ (% ของราคาปิดต่อวัน)"
            hint="หักจากส่วนแบ่งผู้ขายเมื่อปิดขายสำเร็จ — ตัวอย่าง 1% × 900 ฿ × 3 วัน = 27 ฿"
          >
            <input
              type="number"
              min={0}
              max={100}
              className="input w-full max-w-xs"
              value={settings.listing?.extra_listing_day_fee_pct ?? 1}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  listing: { ...settings.listing, extra_listing_day_fee_pct: Number(e.target.value) },
                })
              }
            />
          </SettingField>
          <SettingField
            label="มัดจำตัวเลือก «ต่ออายุอัตโนมัติ» (บาท)"
            hint="hold แยกจากมัดจำ 10% ครั้งเดียวตอนเผยแพร่ — ต่อรอบเมื่อไม่มีผู้บิดไม่หักเพิ่ม · คืน/ริบตามนโยบาย"
          >
            <input
              type="number"
              min={0}
              className="input w-full max-w-xs"
              value={settings.listing?.auto_renew_option_fee_thb ?? 20}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  listing: { ...settings.listing, auto_renew_option_fee_thb: Number(e.target.value) },
                })
              }
            />
          </SettingField>
        </section>

        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div>
            <h2 className="font-semibold text-brand-900">แจ้งเตือนแอดมิน</h2>
            <p className="mt-1 text-sm text-slate-500">
              ส่งข้อความไป Slack เมื่อมีงานค้าง — เก็บใน DB (ไม่ commit URL ลง git)
            </p>
          </div>
          <SettingField
            label="Slack Webhook URL"
            hint="Incoming Webhook จาก Slack workspace — ปล่อยว่างถ้าไม่ต้องการแจ้งเตือน"
          >
            <input
              type="url"
              className="input w-full"
              placeholder="https://hooks.slack.com/services/..."
              value={String(settings.notifications.slack_webhook_url ?? "")}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  notifications: { ...settings.notifications, slack_webhook_url: e.target.value },
                })
              }
            />
          </SettingField>
          <button type="button" className="btn-secondary" onClick={testNotify}>
            ทดสอบแจ้งเตือน
          </button>
        </section>

        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-6">
          <button type="submit" className="btn-primary">
            บันทึก
          </button>
          {msg ? <p className="text-sm text-brand-700">{msg}</p> : null}
        </div>
      </form>
    </div>
  );
}
