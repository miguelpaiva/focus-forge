import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://rqfdjcipmkxjjmqhremv.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJxZmRqY2lwbWt4amptcWhyZW12Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1MzU0MDksImV4cCI6MjA5MjExMTQwOX0.k_DXkjgt1kVeRMGr0teC0PrtrxFiXHZPFNPbRLftPAo'

export const supabase = createClient(supabaseUrl, supabaseKey)