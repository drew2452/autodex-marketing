import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'jsr:@supabase/supabase-js@2.49.8';
import * as kv from './kv_store.tsx';

const app = new Hono();

// Configure CORS to allow all origins
app.use('*', cors({
  origin: '*',
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization'],
  exposeHeaders: ['Content-Length'],
  maxAge: 600,
  credentials: false,
}));
app.use('*', logger(console.log));

const BUCKET_NAME = 'make-0fd0e039-vehicle-images';

// Create supabase client for auth and storage operations
const getSupabase = () => createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Initialize storage on startup
(async () => {
  try {
    console.log('Initializing server...');

    // Create storage bucket if it doesn't exist
    const supabase = getSupabase();
    const { data: buckets } = await supabase.storage.listBuckets();
    const bucketExists = buckets?.some(bucket => bucket.name === BUCKET_NAME);
    
    if (!bucketExists) {
      console.log('Creating storage bucket for vehicle images...');
      await supabase.storage.createBucket(BUCKET_NAME, {
        public: false,
        fileSizeLimit: 10485760 // 10MB limit
      });
      console.log('Storage bucket created successfully');
    } else {
      console.log('Storage bucket already exists');
    }
  } catch (error) {
    console.log(`Error during initialization: ${error}`);
  }
})();

// Health check endpoint
app.get('/make-server-0fd0e039/health', (c) => {
  return c.json({ 
    status: 'ok', 
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Seed demo data endpoint (public, idempotent)
app.post('/make-server-0fd0e039/seed-demo', async (c) => {
  try {
    // Check if demo data already exists
    const existing = await kv.getByPrefix('vehicle:');
    if (existing && existing.length > 0) {
      return c.json({ message: `Demo data already exists (${existing.length} vehicles). Delete existing vehicles first or use ?force=true to overwrite.`, seeded: false });
    }

    const now = new Date();
    const daysAgo = (days: number) => {
      const d = new Date(now);
      d.setDate(d.getDate() - days);
      return d.toISOString();
    };

    const demoVehicles = [
      // LUXURY (4)
      {
        id: 'demo-lux-001', dealershipId: 'demo', make: 'Mercedes-Benz', model: 'S 580', year: 2025, price: 118900,
        thumbnail: 'https://images.unsplash.com/photo-1548783912-a177336efc79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxNZXJjZWRlcyUyMEJlbnolMjBTJTIwQ2xhc3MlMjBsdXh1cnklMjBzZWRhbiUyMGRhcmt8ZW58MXx8fHwxNzczNzI2MzA3fDA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Luxury', mileage: 1200, color: 'Obsidian Black', transmission: 'Automatic',
        description: 'The flagship Mercedes-Benz S 580 with MBUX Hyperscreen, Burmester 4D surround sound, and Executive Rear Seat Package. A masterclass in luxury.', featured: true, dateAdded: daysAgo(3), stockNumber: 'LUX-001'
      },
      {
        id: 'demo-lux-002', dealershipId: 'demo', make: 'BMW', model: '760i xDrive', year: 2025, price: 113500,
        thumbnail: 'https://images.unsplash.com/photo-1731142582229-e0ee70302c02?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCTVclMjA3JTIwc2VyaWVzJTIwbHV4dXJ5JTIwc2VkYW58ZW58MXx8fHwxNzczNzI2MzA3fDA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Luxury', mileage: 3400, color: 'Tanzanite Blue', transmission: 'Automatic',
        description: 'BMW\'s ultimate luxury sedan with twin-turbo V8, Executive Lounge seating, and Theatre Screen entertainment system.', featured: false, dateAdded: daysAgo(20), stockNumber: 'LUX-002'
      },
      {
        id: 'demo-lux-003', dealershipId: 'demo', make: 'Audi', model: 'A8 L', year: 2025, price: 95400,
        thumbnail: 'https://images.unsplash.com/photo-1668763697462-b36a59b54a45?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBdWRpJTIwQTglMjBsdXh1cnklMjBjYXJ8ZW58MXx8fHwxNzczNzI2MzA3fDA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Luxury', mileage: 8200, color: 'Glacier White', transmission: 'Automatic',
        description: 'Long-wheelbase Audi A8 with predictive active suspension, rear relaxation package, and Bang & Olufsen 3D sound system.', featured: false, dateAdded: daysAgo(35), stockNumber: 'LUX-003'
      },
      {
        id: 'demo-lux-004', dealershipId: 'demo', make: 'Lexus', model: 'LS 500h', year: 2025, price: 83250,
        thumbnail: 'https://images.unsplash.com/photo-1653308072963-373add9e0e8a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxMZXh1cyUyMExTJTIwc2VkYW4lMjBsdXh1cnl8ZW58MXx8fHwxNzczNzI2MzA4fDA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Luxury', mileage: 5100, color: 'Manganese Luster', transmission: 'Automatic',
        description: 'Hybrid luxury at its finest — the LS 500h combines a 3.5L V6 hybrid with hand-pleated door trim and Kiriko glass interior accents.', featured: false, dateAdded: daysAgo(10), stockNumber: 'LUX-004'
      },
      // SPORTS (4)
      {
        id: 'demo-spt-001', dealershipId: 'demo', make: 'Porsche', model: '911 Carrera GTS', year: 2025, price: 152450,
        thumbnail: 'https://images.unsplash.com/photo-1742414955049-d332bc45b51a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxQb3JzY2hlJTIwOTExJTIwc3BvcnRzJTIwY2FyJTIwcmVkfGVufDF8fHx8MTc3MzcyNjMwOXww&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Sports', mileage: 2800, color: 'Guards Red', transmission: 'Manual',
        description: 'The 911 Carrera GTS with a 3.0L twin-turbo flat-six producing 473 hp, sport exhaust, and rear-axle steering. Pure driving nirvana.', featured: false, dateAdded: daysAgo(5), stockNumber: 'SPT-001'
      },
      {
        id: 'demo-spt-002', dealershipId: 'demo', make: 'Chevrolet', model: 'Corvette Z06', year: 2025, price: 115000,
        thumbnail: 'https://images.unsplash.com/photo-1685580712146-503f3fa948f9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxDaGV2cm9sZXQlMjBDb3J2ZXR0ZSUyMHNwb3J0cyUyMGNhcnxlbnwxfHx8fDE3NzM3MjYzMDl8MA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Sports', mileage: 1500, color: 'Torch Red', transmission: 'Automatic',
        description: 'Mid-engine American supercar with a 5.5L flat-plane-crank V8 revving to 8,600 RPM. 670 hp of track-ready performance.', featured: false, dateAdded: daysAgo(7), stockNumber: 'SPT-002'
      },
      {
        id: 'demo-spt-003', dealershipId: 'demo', make: 'BMW', model: 'M4 Competition', year: 2025, price: 82900,
        thumbnail: 'https://images.unsplash.com/photo-1549344087-bce31daded07?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCTVclMjBNNCUyMHNwb3J0cyUyMGNvdXBlfGVufDF8fHx8MTc3MzcyNjMwOXww&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Sports', mileage: 6200, color: 'Isle of Man Green', transmission: 'Automatic',
        description: 'The M4 Competition with 503 hp twin-turbo inline-six, carbon fiber roof, and M Drive Professional for track day telemetry.', featured: false, dateAdded: daysAgo(25), stockNumber: 'SPT-003'
      },
      {
        id: 'demo-spt-004', dealershipId: 'demo', make: 'Ford', model: 'Mustang GT', year: 2025, price: 55290,
        thumbnail: 'https://images.unsplash.com/photo-1631625350613-d66f1b19544f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxGb3JkJTIwTXVzdGFuZyUyMEdUJTIwc3BvcnRzJTIwY2FyfGVufDF8fHx8MTc3MzcyNjMxMHww&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Sports', mileage: 4300, color: 'Vapor Blue', transmission: 'Manual',
        description: 'The 7th-gen Mustang GT with a 5.0L Coyote V8 producing 486 hp, Performance Pack, and active valve exhaust.', featured: false, dateAdded: daysAgo(12), stockNumber: 'SPT-004'
      },
      // ELECTRIC (4)
      {
        id: 'demo-elc-001', dealershipId: 'demo', make: 'Tesla', model: 'Model S Plaid', year: 2025, price: 89990,
        thumbnail: 'https://images.unsplash.com/photo-1762788145214-6138f746df82?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxUZXNsYSUyME1vZGVsJTIwUyUyMGVsZWN0cmljJTIwc2VkYW58ZW58MXx8fHwxNzczNzI2MzEwfDA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Electric', mileage: 2100, color: 'Pearl White', transmission: 'Automatic',
        description: 'Tri-motor all-wheel drive with 1,020 hp, 0-60 in 1.99 seconds, and 390 miles of range. The quickest production car ever made.', featured: false, dateAdded: daysAgo(4), stockNumber: 'ELC-001'
      },
      {
        id: 'demo-elc-002', dealershipId: 'demo', make: 'Tesla', model: 'Model 3 Performance', year: 2025, price: 52990,
        thumbnail: 'https://images.unsplash.com/photo-1610470832703-95d40c3fad55?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxUZXNsYSUyME1vZGVsJTIwMyUyMHdoaXRlJTIwZWxlY3RyaWN8ZW58MXx8fHwxNzczNzI2MzExfDA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Electric', mileage: 8500, color: 'Ultra White', transmission: 'Automatic',
        description: 'The Highland refresh Model 3 Performance with dual-motor AWD, track mode, carbon fiber spoiler, and 303 miles of range.', featured: false, dateAdded: daysAgo(18), stockNumber: 'ELC-002'
      },
      {
        id: 'demo-elc-003', dealershipId: 'demo', make: 'Rivian', model: 'R1T Adventure', year: 2025, price: 75900,
        thumbnail: 'https://images.unsplash.com/photo-1667137091766-1c8875148598?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxSaXZpYW4lMjBSMVQlMjBlbGVjdHJpYyUyMHRydWNrfGVufDF8fHx8MTc3MzcyNjMxMXww&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Electric', mileage: 3200, color: 'Forest Green', transmission: 'Automatic',
        description: 'The electric adventure truck with quad-motor AWD, 835 hp, integrated camp kitchen, and a built-in air compressor. Go anywhere, silently.', featured: false, dateAdded: daysAgo(2), stockNumber: 'ELC-003'
      },
      {
        id: 'demo-elc-004', dealershipId: 'demo', make: 'BMW', model: 'i4 M50', year: 2025, price: 67900,
        thumbnail: 'https://images.unsplash.com/photo-1692217679674-25012d8bcc17?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCTVclMjBpNCUyMGVsZWN0cmljJTIwY2FyfGVufDF8fHx8MTc3MzcyNjMxMXww&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Electric', mileage: 4700, color: 'Frozen Portimao Blue', transmission: 'Automatic',
        description: 'BMW\'s electric gran coupe with 536 hp dual motors, M Sport brakes, adaptive M suspension, and 270 miles of range.', featured: false, dateAdded: daysAgo(30), stockNumber: 'ELC-004'
      },
      // EXOTIC (4)
      {
        id: 'demo-exo-001', dealershipId: 'demo', make: 'Lamborghini', model: 'Huracán Tecnica', year: 2025, price: 306000,
        thumbnail: 'https://images.unsplash.com/photo-1708063787302-01f3f2cc397b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxMYW1ib3JnaGluaSUyMEh1cmFjYW4lMjBleG90aWMlMjBzdXBlcmNhcnxlbnwxfHx8fDE3NzM3MjYzMTJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Exotic', mileage: 900, color: 'Giallo Auge', transmission: 'Automatic',
        description: 'Rear-wheel drive V10 naturally aspirated perfection. 631 hp, rear-wheel steering, and a cockpit that feels like a fighter jet.', featured: false, dateAdded: daysAgo(6), stockNumber: 'EXO-001'
      },
      {
        id: 'demo-exo-002', dealershipId: 'demo', make: 'Ferrari', model: '296 GTB', year: 2025, price: 348000,
        thumbnail: 'https://images.unsplash.com/photo-1760551950839-aaf9f811576a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxGZXJyYXJpJTIwNDg4JTIwcmVkJTIwZXhvdGljJTIwY2FyfGVufDF8fHx8MTc3MzcyNjMxMnww&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Exotic', mileage: 1800, color: 'Rosso Corsa', transmission: 'Automatic',
        description: 'Ferrari\'s plug-in hybrid berlinetta with a twin-turbo V6 and electric motor producing 818 combined hp. The future of Maranello.', featured: false, dateAdded: daysAgo(1), stockNumber: 'EXO-002'
      },
      {
        id: 'demo-exo-003', dealershipId: 'demo', make: 'McLaren', model: '750S', year: 2025, price: 322000,
        thumbnail: 'https://images.unsplash.com/photo-1666497954055-0b500e5bf54b?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxNY0xhcmVuJTIwNzIwUyUyMG9yYW5nZSUyMHN1cGVyY2FyfGVufDF8fHx8MTc3MzcyNjMxM3ww&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Exotic', mileage: 650, color: 'McLaren Orange', transmission: 'Automatic',
        description: 'The evolution of McLaren\'s Super Series. Twin-turbo 4.0L V8 with 740 hp, carbon fiber MonoCell II chassis, and proactive damping.', featured: false, dateAdded: daysAgo(9), stockNumber: 'EXO-003'
      },
      {
        id: 'demo-exo-004', dealershipId: 'demo', make: 'Aston Martin', model: 'DB12', year: 2025, price: 249000,
        thumbnail: 'https://images.unsplash.com/photo-1766820874687-6f4d72fec59e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxBc3RvbiUyME1hcnRpbiUyMERCMTElMjBleG90aWMlMjBncmFuZCUyMHRvdXJlcnxlbnwxfHx8fDE3NzM3MjYzMTN8MA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Exotic', mileage: 2400, color: 'Magnetic Silver', transmission: 'Automatic',
        description: 'The world\'s first super tourer. Twin-turbo V8 with 671 hp, hand-stitched Bridge of Weir leather, and an interior designed to rival a Savile Row suit.', featured: false, dateAdded: daysAgo(15), stockNumber: 'EXO-004'
      },
      // TRUCKS (4)
      {
        id: 'demo-trk-001', dealershipId: 'demo', make: 'Ford', model: 'F-150 Raptor R', year: 2025, price: 109145,
        thumbnail: 'https://images.unsplash.com/photo-1712519966346-5e5bc617bfdc?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxGb3JkJTIwRjE1MCUyMHBpY2t1cCUyMHRydWNrfGVufDF8fHx8MTc3MzY5MzQ0Mnww&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Trucks', mileage: 4100, color: 'Avalanche Gray', transmission: 'Automatic',
        description: 'The ultimate off-road pickup with a supercharged 5.2L V8 making 720 hp, FOX Live Valve shocks, and 37-inch BFGoodrich tires.', featured: false, dateAdded: daysAgo(8), stockNumber: 'TRK-001'
      },
      {
        id: 'demo-trk-002', dealershipId: 'demo', make: 'RAM', model: '1500 TRX', year: 2025, price: 92010,
        thumbnail: 'https://images.unsplash.com/photo-1749236828438-affd6cde593d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxSQU0lMjAxNTAwJTIwdHJ1Y2slMjBibGFja3xlbnwxfHx8fDE3NzM3MjYzMTR8MA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Trucks', mileage: 7600, color: 'Diamond Black', transmission: 'Automatic',
        description: 'The supercharged 6.2L HEMI V8 produces 702 hp in a luxury-appointed cabin. Bilstein adaptive dampers tame any terrain.', featured: false, dateAdded: daysAgo(22), stockNumber: 'TRK-002'
      },
      {
        id: 'demo-trk-003', dealershipId: 'demo', make: 'Toyota', model: 'Tundra TRD Pro', year: 2025, price: 66415,
        thumbnail: 'https://images.unsplash.com/photo-1770691995801-561e4e129642?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxUb3lvdGElMjBUdW5kcmElMjBwaWNrdXAlMjB0cnVja3xlbnwxfHx8fDE3NzM3MjYzMTR8MA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Trucks', mileage: 3900, color: 'Solar Octane', transmission: 'Automatic',
        description: 'Toyota\'s i-FORCE MAX twin-turbo V6 hybrid with 437 hp, FOX internal bypass shocks, multi-terrain select, and legendary reliability.', featured: false, dateAdded: daysAgo(11), stockNumber: 'TRK-003'
      },
      {
        id: 'demo-trk-004', dealershipId: 'demo', make: 'Chevrolet', model: 'Silverado ZR2', year: 2025, price: 71500,
        thumbnail: 'https://images.unsplash.com/photo-1647698848537-c72bd8049ed0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxDaGV2cm9sZXQlMjBTaWx2ZXJhZG8lMjB0cnVja3xlbnwxfHx8fDE3NzM3MjYzMTV8MA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'Trucks', mileage: 5400, color: 'Summit White', transmission: 'Automatic',
        description: 'Chevy\'s most capable off-road truck with Multimatic DSSV dampers, front and rear e-lockers, underbody skid plates, and a 6.2L V8.', featured: false, dateAdded: daysAgo(28), stockNumber: 'TRK-004'
      },
      // SUVs (4)
      {
        id: 'demo-suv-001', dealershipId: 'demo', make: 'Land Rover', model: 'Range Rover SV', year: 2025, price: 185400,
        thumbnail: 'https://images.unsplash.com/photo-1506616995931-556bc0c90c16?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxSYW5nZSUyMFJvdmVyJTIwbHV4dXJ5JTIwU1VWfGVufDF8fHx8MTc3MzcyNjMxNXww&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'SUVs', mileage: 4600, color: 'Carpathian Grey', transmission: 'Automatic',
        description: 'The Range Rover SV combines ultimate luxury with all-terrain capability. Twin-turbo V8, ceramic finishers, and SV Bespoke Paint to Sample.', featured: false, dateAdded: daysAgo(13), stockNumber: 'SUV-001'
      },
      {
        id: 'demo-suv-002', dealershipId: 'demo', make: 'BMW', model: 'X5 M Competition', year: 2025, price: 120500,
        thumbnail: 'https://images.unsplash.com/photo-1635990716619-7710162ea073?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxCTVclMjBYNSUyMFNVVnxlbnwxfHx8fDE3NzM2NDUyODJ8MA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'SUVs', mileage: 6800, color: 'Marina Bay Blue', transmission: 'Automatic',
        description: 'BMW\'s high-performance SUV with 617 hp twin-turbo V8, M Sport exhaust, adaptive M suspension, and M xDrive all-wheel drive.', featured: false, dateAdded: daysAgo(2), stockNumber: 'SUV-002'
      },
      {
        id: 'demo-suv-003', dealershipId: 'demo', make: 'Mercedes-Benz', model: 'GLE 63 S AMG', year: 2025, price: 118350,
        thumbnail: 'https://images.unsplash.com/photo-1692970096012-599b1d7c62c0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxNZXJjZWRlcyUyMEdMRSUyMFNVVnxlbnwxfHx8fDE3NzM3MjYzMTZ8MA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'SUVs', mileage: 3200, color: 'Selenite Grey', transmission: 'Automatic',
        description: 'AMG\'s handcrafted 4.0L twin-turbo V8 with EQ Boost produces 603 hp. AMG RIDE CONTROL+ air suspension and performance steering.', featured: false, dateAdded: daysAgo(7), stockNumber: 'SUV-003'
      },
      {
        id: 'demo-suv-004', dealershipId: 'demo', make: 'Porsche', model: 'Cayenne Turbo GT', year: 2025, price: 191500,
        thumbnail: 'https://images.unsplash.com/photo-1649296303096-38245976e01e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxQb3JzY2hlJTIwQ2F5ZW5uZSUyMFNVVnxlbnwxfHx8fDE3NzM2NDUyODR8MA&ixlib=rb-4.1.0&q=80&w=1080',
        videoUrl: '', category: 'SUVs', mileage: 1800, color: 'Arctic Grey', transmission: 'Automatic',
        description: 'The fastest SUV to lap the Nürburgring. Twin-turbo V8, 659 hp, titanium exhaust, carbon ceramic brakes, and PASM sport suspension.', featured: false, dateAdded: daysAgo(0), stockNumber: 'SUV-004'
      },
    ];

    // Write all vehicles to KV store
    const entries: [string, any][] = demoVehicles.map(v => [`vehicle:${v.id}`, { ...v, createdAt: v.dateAdded, updatedAt: v.dateAdded }]);
    await kv.mset(entries);

    console.log(`Seeded ${demoVehicles.length} demo vehicles successfully`);
    return c.json({ message: `Successfully seeded ${demoVehicles.length} demo vehicles`, seeded: true, count: demoVehicles.length });
  } catch (error) {
    console.log(`Error seeding demo data: ${error}`);
    return c.json({ error: `Failed to seed demo data: ${error instanceof Error ? error.message : String(error)}` }, 500);
  }
});

// ==================== GENERIC KV WRITE ENDPOINTS ====================
// These bypass RLS by using the service role key on the server side

// KV Set - write a key-value pair (requires auth)
app.post('/make-server-0fd0e039/kv/set', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized kv/set attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { key, value } = await c.req.json();
    if (!key) {
      return c.json({ error: 'Key is required' }, 400);
    }

    await kv.set(key, value);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error in kv/set: ${error}`);
    return c.json({ error: `Failed to set key: ${error instanceof Error ? error.message : String(error)}` }, 500);
  }
});

// KV Delete - delete a key-value pair (requires auth)
app.post('/make-server-0fd0e039/kv/del', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized kv/del attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { key } = await c.req.json();
    if (!key) {
      return c.json({ error: 'Key is required' }, 400);
    }

    await kv.del(key);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error in kv/del: ${error}`);
    return c.json({ error: `Failed to delete key: ${error instanceof Error ? error.message : String(error)}` }, 500);
  }
});

// OPTIONS handler for upload endpoint (CORS preflight)
app.options('/make-server-0fd0e039/upload-image', (c) => {
  return c.text('', 204);
});

// Upload image endpoint (requires auth)
app.post('/make-server-0fd0e039/upload-image', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized image upload attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const formData = await c.req.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return c.json({ error: 'No file provided' }, 400);
    }

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      return c.json({ error: 'Invalid file type. Please upload an image (JPG, PNG, WEBP, or GIF)' }, 400);
    }

    // Generate unique filename
    const fileExt = file.name.split('.').pop();
    const fileName = `${crypto.randomUUID()}.${fileExt}`;
    const filePath = `thumbnails/${fileName}`;

    // Convert File to ArrayBuffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    // Upload to Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from(BUCKET_NAME)
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false
      });

    if (uploadError) {
      console.log(`Error uploading image to storage: ${uploadError.message}`);
      return c.json({ error: 'Failed to upload image' }, 500);
    }

    // Create a signed URL (valid for 10 years)
    const { data: signedUrlData, error: urlError } = await supabase.storage
      .from(BUCKET_NAME)
      .createSignedUrl(filePath, 315360000); // 10 years in seconds

    if (urlError || !signedUrlData) {
      console.log(`Error creating signed URL: ${urlError?.message}`);
      return c.json({ error: 'Failed to create image URL' }, 500);
    }

    console.log(`Image uploaded successfully: ${filePath}`);
    return c.json({ 
      url: signedUrlData.signedUrl,
      path: filePath 
    });
  } catch (error) {
    console.log(`Unexpected error during image upload: ${error}`);
    return c.json({ error: 'Failed to upload image' }, 500);
  }
});

// Sign up route - DISABLED FOR SECURITY
app.post('/make-server-0fd0e039/signup', async (c) => {
  console.log('Signup attempt blocked - signup is disabled for security');
  return c.json({ 
    error: 'Public signup is disabled. New admin accounts must be created through the Supabase Dashboard.' 
  }, 403);
});

// Get all vehicles
app.get('/make-server-0fd0e039/vehicles', async (c) => {
  try {
    console.log('Fetching vehicles from database...');
    const vehicles = await kv.getByPrefix('vehicle:');
    console.log(`Successfully fetched ${vehicles?.length || 0} vehicles`);
    return c.json({ vehicles: vehicles || [] });
  } catch (error) {
    console.log(`Error fetching vehicles: ${error}`);
    return c.json({ error: `Failed to fetch vehicles: ${error instanceof Error ? error.message : String(error)}` }, 500);
  }
});

// Get single vehicle
app.get('/make-server-0fd0e039/vehicles/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const vehicle = await kv.get(`vehicle:${id}`);
    
    if (!vehicle) {
      return c.json({ error: 'Vehicle not found' }, 404);
    }
    
    return c.json({ vehicle });
  } catch (error) {
    console.log(`Error fetching vehicle: ${error}`);
    return c.json({ error: 'Failed to fetch vehicle' }, 500);
  }
});

// Bulk import vehicles from CSV (requires auth) - MUST be before POST /vehicles to avoid route conflict
app.post('/make-server-0fd0e039/vehicles/bulk-import', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized bulk import attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { vehicles } = await c.req.json();
    
    if (!Array.isArray(vehicles) || vehicles.length === 0) {
      return c.json({ error: 'Invalid vehicle data. Expected array of vehicles.' }, 400);
    }

    console.log(`Bulk importing ${vehicles.length} vehicles...`);
    
    // Fetch all existing vehicles ONCE before the loop (not N times)
    let existingVehicles: any[] = [];
    try {
      existingVehicles = await kv.getByPrefix('vehicle:');
    } catch (e) {
      console.log(`Warning: could not fetch existing vehicles for dedup: ${e}`);
    }

    let imported = 0;
    const errors: any[] = [];

    for (const vehicle of vehicles) {
      try {
        let existingVehicle = null;
        if (vehicle.stockNumber) {
          existingVehicle = existingVehicles.find((v: any) => v.stockNumber === vehicle.stockNumber);
        }

        const id = existingVehicle?.id || crypto.randomUUID();
        
        const vehicleData = {
          ...vehicle,
          id,
          createdAt: existingVehicle?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
        
        await kv.set(`vehicle:${id}`, vehicleData);
        imported++;
      } catch (error) {
        console.log(`Error importing vehicle: ${error}`);
        errors.push({ vehicle: vehicle.make + ' ' + vehicle.model, error: String(error) });
      }
    }

    console.log(`Successfully imported ${imported} out of ${vehicles.length} vehicles`);
    
    return c.json({ 
      imported, 
      total: vehicles.length,
      errors: errors.length > 0 ? errors : undefined 
    });
  } catch (error) {
    console.log(`Error during bulk import: ${error}`);
    return c.json({ error: `Failed to import vehicles: ${error instanceof Error ? error.message : String(error)}` }, 500);
  }
});

// Create vehicle (requires auth)
app.post('/make-server-0fd0e039/vehicles', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized vehicle creation attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const vehicle = await c.req.json();
    const id = vehicle.id || crypto.randomUUID();
    
    const vehicleData = {
      ...vehicle,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`vehicle:${id}`, vehicleData);
    
    return c.json({ vehicle: vehicleData });
  } catch (error) {
    console.log(`Error creating vehicle: ${error}`);
    return c.json({ error: 'Failed to create vehicle' }, 500);
  }
});

// Update vehicle (requires auth)
app.put('/make-server-0fd0e039/vehicles/:id', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized vehicle update attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const id = c.req.param('id');
    const updates = await c.req.json();
    
    const existing = await kv.get(`vehicle:${id}`);
    if (!existing) {
      return c.json({ error: 'Vehicle not found' }, 404);
    }
    
    const vehicleData = {
      ...existing,
      ...updates,
      id,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`vehicle:${id}`, vehicleData);
    
    return c.json({ vehicle: vehicleData });
  } catch (error) {
    console.log(`Error updating vehicle: ${error}`);
    return c.json({ error: 'Failed to update vehicle' }, 500);
  }
});

// Delete vehicle (requires auth)
app.delete('/make-server-0fd0e039/vehicles/:id', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized vehicle deletion attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const id = c.req.param('id');
    await kv.del(`vehicle:${id}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting vehicle: ${error}`);
    return c.json({ error: 'Failed to delete vehicle' }, 500);
  }
});

// Bulk delete all vehicles (requires auth)
app.delete('/make-server-0fd0e039/vehicles', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized bulk deletion attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    console.log('Bulk deleting all vehicles...');
    const vehicles = await kv.getByPrefix('vehicle:');
    
    let deleted = 0;
    for (const vehicle of vehicles) {
      try {
        await kv.del(`vehicle:${(vehicle as any).id}`);
        deleted++;
      } catch (error) {
        console.log(`Error deleting vehicle ${(vehicle as any).id}: ${error}`);
      }
    }

    console.log(`Successfully deleted ${deleted} vehicles`);
    return c.json({ success: true, deleted });
  } catch (error) {
    console.log(`Error bulk deleting vehicles: ${error}`);
    return c.json({ error: 'Failed to bulk delete vehicles' }, 500);
  }
});

// Initialize demo data (public endpoint)
app.post('/make-server-0fd0e039/init-demo-data', async (c) => {
  try {
    const { demoData } = await c.req.json();
    
    for (const vehicle of demoData) {
      const vehicleData = {
        ...vehicle,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      await kv.set(`vehicle:${vehicle.id}`, vehicleData);
    }
    
    return c.json({ success: true, count: demoData.length });
  } catch (error) {
    console.log(`Error initializing demo data: ${error}`);
    return c.json({ error: 'Failed to initialize demo data' }, 500);
  }
});

// ==================== TEAM MEMBER ROUTES ====================

// Get all team members
app.get('/make-server-0fd0e039/team-members', async (c) => {
  try {
    console.log('Fetching team members from database...');
    const teamMembers = await kv.getByPrefix('team-member:');
    console.log(`Successfully fetched ${teamMembers?.length || 0} team members`);
    return c.json({ teamMembers: teamMembers || [] });
  } catch (error) {
    console.log(`Error fetching team members: ${error}`);
    return c.json({ error: `Failed to fetch team members: ${error instanceof Error ? error.message : String(error)}` }, 500);
  }
});

// Get single team member
app.get('/make-server-0fd0e039/team-members/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const teamMember = await kv.get(`team-member:${id}`);
    
    if (!teamMember) {
      return c.json({ error: 'Team member not found' }, 404);
    }
    
    return c.json({ teamMember });
  } catch (error) {
    console.log(`Error fetching team member: ${error}`);
    return c.json({ error: 'Failed to fetch team member' }, 500);
  }
});

// Create team member (requires auth)
app.post('/make-server-0fd0e039/team-members', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized team member creation attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const teamMember = await c.req.json();
    const id = teamMember.id || crypto.randomUUID();
    
    const teamMemberData = {
      ...teamMember,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`team-member:${id}`, teamMemberData);
    
    return c.json({ teamMember: teamMemberData });
  } catch (error) {
    console.log(`Error creating team member: ${error}`);
    return c.json({ error: 'Failed to create team member' }, 500);
  }
});

// Update team member (requires auth)
app.put('/make-server-0fd0e039/team-members/:id', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized team member update attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const id = c.req.param('id');
    const updates = await c.req.json();
    
    const existing = await kv.get(`team-member:${id}`);
    if (!existing) {
      return c.json({ error: 'Team member not found' }, 404);
    }
    
    const teamMemberData = {
      ...existing,
      ...updates,
      id,
      updatedAt: new Date().toISOString()
    };
    
    await kv.set(`team-member:${id}`, teamMemberData);
    
    return c.json({ teamMember: teamMemberData });
  } catch (error) {
    console.log(`Error updating team member: ${error}`);
    return c.json({ error: 'Failed to update team member' }, 500);
  }
});

// Delete team member (requires auth)
app.delete('/make-server-0fd0e039/team-members/:id', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized team member deletion attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const id = c.req.param('id');
    await kv.del(`team-member:${id}`);
    
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting team member: ${error}`);
    return c.json({ error: 'Failed to delete team member' }, 500);
  }
});

// ==================== USER MANAGEMENT ROUTES ====================

// Get all admin users (requires auth)
app.get('/make-server-0fd0e039/users', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized user list attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    // List all users using admin API
    const { data, error } = await supabase.auth.admin.listUsers();
    
    if (error) {
      console.log(`Error listing users: ${error.message}`);
      return c.json({ error: 'Failed to fetch users' }, 500);
    }

    // Format user data for frontend
    const users = data.users.map(u => ({
      id: u.id,
      email: u.email,
      name: u.user_metadata?.name || 'N/A',
      createdAt: u.created_at,
      lastSignIn: u.last_sign_in_at
    }));
    
    return c.json({ users });
  } catch (error) {
    console.log(`Unexpected error fetching users: ${error}`);
    return c.json({ error: 'Failed to fetch users' }, 500);
  }
});

// Delete user (requires auth)
app.delete('/make-server-0fd0e039/users/:id', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    
    if (!user?.id || authError) {
      console.log(`Unauthorized user deletion attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const userIdToDelete = c.req.param('id');
    
    // Prevent users from deleting themselves
    if (user.id === userIdToDelete) {
      return c.json({ error: 'You cannot delete your own account while logged in' }, 400);
    }

    // Delete user using admin API
    const { error } = await supabase.auth.admin.deleteUser(userIdToDelete);
    
    if (error) {
      console.log(`Error deleting user: ${error.message}`);
      return c.json({ error: 'Failed to delete user' }, 500);
    }

    console.log(`User deleted successfully: ${userIdToDelete}`);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Unexpected error deleting user: ${error}`);
    return c.json({ error: 'Failed to delete user' }, 500);
  }
});

// ==================== CONTACT FORM ROUTES ====================

// Submit contact form (public — no auth required)
app.post('/make-server-0fd0e039/contact', async (c) => {
  try {
    const { name, email, dealership, phone, message } = await c.req.json();

    if (!name || !email || !message) {
      return c.json({ error: 'Name, email, and message are required' }, 400);
    }

    const id = crypto.randomUUID();
    const submission = {
      id,
      name,
      email,
      dealership: dealership || '',
      phone: phone || '',
      message,
      read: false,
      submittedAt: new Date().toISOString(),
    };

    await kv.set(`contact:${id}`, submission);
    console.log(`Contact form submission stored: ${id} from ${email}`);

    return c.json({ success: true, id });
  } catch (error) {
    console.log(`Error storing contact form submission: ${error}`);
    return c.json({ error: `Failed to submit contact form: ${error instanceof Error ? error.message : String(error)}` }, 500);
  }
});

// Get all contact submissions (requires auth)
app.get('/make-server-0fd0e039/contact', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      console.log(`Unauthorized contact list attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const submissions = await kv.getByPrefix('contact:');
    // Sort newest first
    const sorted = (submissions || []).sort((a: any, b: any) =>
      new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
    );

    return c.json({ submissions: sorted });
  } catch (error) {
    console.log(`Error fetching contact submissions: ${error}`);
    return c.json({ error: 'Failed to fetch contact submissions' }, 500);
  }
});

// Delete contact submission (requires auth)
app.delete('/make-server-0fd0e039/contact/:id', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const id = c.req.param('id');
    await kv.del(`contact:${id}`);
    console.log(`Contact submission deleted: ${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting contact submission: ${error}`);
    return c.json({ error: 'Failed to delete contact submission' }, 500);
  }
});

// ==================== SHOWCASE / LANDING PAGE VIDEO ROUTES ====================

// Get all showcase items (public — displayed on landing page)
app.get('/make-server-0fd0e039/showcase', async (c) => {
  try {
    console.log('Fetching showcase items...');
    const items = await kv.getByPrefix('showcase:');
    const sorted = (items || []).sort((a: any, b: any) => (a.order ?? 999) - (b.order ?? 999));
    console.log(`Successfully fetched ${sorted.length} showcase items`);
    return c.json({ items: sorted });
  } catch (error) {
    console.log(`Error fetching showcase items: ${error}`);
    return c.json({ error: `Failed to fetch showcase items: ${error instanceof Error ? error.message : String(error)}` }, 500);
  }
});

// Create showcase item (requires auth)
app.post('/make-server-0fd0e039/showcase', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id || authError) {
      console.log(`Unauthorized showcase creation attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const item = await c.req.json();
    const id = item.id || crypto.randomUUID();
    const showcaseData = {
      ...item,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    await kv.set(`showcase:${id}`, showcaseData);
    console.log(`Showcase item created: ${id}`);
    return c.json({ item: showcaseData });
  } catch (error) {
    console.log(`Error creating showcase item: ${error}`);
    return c.json({ error: 'Failed to create showcase item' }, 500);
  }
});

// Update showcase item (requires auth)
app.put('/make-server-0fd0e039/showcase/:id', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id || authError) {
      console.log(`Unauthorized showcase update attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const id = c.req.param('id');
    const updates = await c.req.json();
    const existing = await kv.get(`showcase:${id}`);
    if (!existing) {
      return c.json({ error: 'Showcase item not found' }, 404);
    }
    const showcaseData = {
      ...existing,
      ...updates,
      id,
      updatedAt: new Date().toISOString()
    };
    await kv.set(`showcase:${id}`, showcaseData);
    console.log(`Showcase item updated: ${id}`);
    return c.json({ item: showcaseData });
  } catch (error) {
    console.log(`Error updating showcase item: ${error}`);
    return c.json({ error: 'Failed to update showcase item' }, 500);
  }
});

// Delete showcase item (requires auth)
app.delete('/make-server-0fd0e039/showcase/:id', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id || authError) {
      console.log(`Unauthorized showcase deletion attempt: ${authError?.message}`);
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const id = c.req.param('id');
    await kv.del(`showcase:${id}`);
    console.log(`Showcase item deleted: ${id}`);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting showcase item: ${error}`);
    return c.json({ error: 'Failed to delete showcase item' }, 500);
  }
});

// Reorder showcase items (requires auth)
app.put('/make-server-0fd0e039/showcase-reorder', async (c) => {
  try {
    const supabase = getSupabase();
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);
    if (!user?.id || authError) {
      return c.json({ error: 'Unauthorized' }, 401);
    }

    const { orderedIds } = await c.req.json();
    if (!Array.isArray(orderedIds)) {
      return c.json({ error: 'orderedIds must be an array' }, 400);
    }

    for (let i = 0; i < orderedIds.length; i++) {
      const existing: any = await kv.get(`showcase:${orderedIds[i]}`);
      if (existing) {
        await kv.set(`showcase:${orderedIds[i]}`, { ...existing, order: i, updatedAt: new Date().toISOString() });
      }
    }

    console.log(`Reordered ${orderedIds.length} showcase items`);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error reordering showcase items: ${error}`);
    return c.json({ error: 'Failed to reorder showcase items' }, 500);
  }
});

Deno.serve(app.fetch);