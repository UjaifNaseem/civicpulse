import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './models/User.js';
import Issue from './models/Issue.js';

const SALT_ROUNDS = 10;

const issuesData = [
  {
    title: 'Large pothole on MG Road near Central Mall',
    description:
      'Deep pothole spanning half the lane causing traffic slowdown and risk to two-wheelers during peak hours.',
    category: 'Roads',
    priority: 'High',
    status: 'Verified',
    address: 'MG Road near Central Mall',
    pincode: '560001',
    city: 'Bangalore',
    state: 'Karnataka',
    images: ['https://upload.wikimedia.org/wikipedia/commons/c/c1/Potholes_on_road.jpg'],
  },
  {
    title: 'Garbage overflow at Sector 7 bins',
    description:
      'Municipal bins are overflowing for three days; waste is spilling onto the footpath and attracting stray animals.',
    category: 'Garbage',
    priority: 'Medium',
    status: 'Pending',
    address: 'Sector 7 residential area',
    pincode: '110001',
    city: 'Delhi',
    state: 'Delhi',
    images: ['https://upload.wikimedia.org/wikipedia/commons/1/1b/Garbage_Overflow_1_2023-12-29.jpeg'],
  },
  {
    title: 'Water pipe burst on Lake View Road',
    description:
      'Major water leakage flooding the street; supply pressure is low in nearby blocks.',
    category: 'Water',
    priority: 'Critical',
    status: 'In Progress',
    address: 'Lake View Road',
    pincode: '400001',
    city: 'Mumbai',
    state: 'Maharashtra',
    images: ['https://upload.wikimedia.org/wikipedia/commons/3/3b/Burst_water_pipe_-_geograph.org.uk_-_6866868.jpg'],
  },
  {
    title: 'Street light not working near Bus Stand',
    description:
      'Entire stretch dark after sunset; safety concern for passengers and shopkeepers.',
    category: 'Lights',
    priority: 'High',
    status: 'Pending',
    address: 'Near City Bus Stand',
    pincode: '302001',
    city: 'Jaipur',
    state: 'Rajasthan',
    images: ['https://upload.wikimedia.org/wikipedia/commons/3/3b/Shattered_light_fixture_3.jpg'],
  },
  {
    title: 'Drainage blocked causing waterlogging',
    description:
      'Storm drain choked; knee-deep water on road during light rain. Foul smell reported.',
    category: 'Drainage',
    priority: 'High',
    status: 'Verified',
    address: 'Main market lane',
    pincode: '226001',
    city: 'Lucknow',
    state: 'Uttar Pradesh',
    images: ['https://upload.wikimedia.org/wikipedia/commons/5/59/Drain_and_waterlogged_farmland%2C_south_of_Bessingby_Beck_-_geograph.org.uk_-_4862728.jpg'],
  },
  {
    title: 'Park benches broken in Nehru Garden',
    description:
      'Several wooden benches are broken or missing planks; elderly visitors cannot sit safely.',
    category: 'Parks',
    priority: 'Low',
    status: 'Resolved',
    address: 'Nehru Garden',
    pincode: '411001',
    city: 'Pune',
    state: 'Maharashtra',
    adminNote: 'Benches replaced on 15 March 2025',
    images: ['https://upload.wikimedia.org/wikipedia/commons/5/5e/Broken_Bench_%2820949764078%29.jpg'],
  },
  {
    title: 'Loud construction noise after 10 PM',
    description:
      'Heavy machinery and drilling continues past permitted hours affecting nearby residents.',
    category: 'Noise',
    priority: 'Medium',
    status: 'Pending',
    address: 'Residential block near IT corridor',
    pincode: '500001',
    city: 'Hyderabad',
    state: 'Telangana',
    images: ['https://upload.wikimedia.org/wikipedia/commons/1/1f/Drilling_rig_at_a_construction_site_in_Tuntorp.jpg'],
  },
  {
    title: 'Road cave-in near school zone',
    description:
      'Surface has sunk forming a depression; urgent barricading needed before school rush.',
    category: 'Roads',
    priority: 'Critical',
    status: 'In Progress',
    address: 'School zone main road',
    pincode: '600001',
    city: 'Chennai',
    state: 'Tamil Nadu',
    images: ['https://upload.wikimedia.org/wikipedia/commons/e/e4/Sinkhole%2C_Bolebrooke_Road%2C_Bexhill.jpg'],
  },
  {
    title: 'Overhead wire hanging dangerously low',
    description:
      'Service wire sagging near head height; risk of contact for pedestrians and vehicles.',
    category: 'Lights',
    priority: 'High',
    status: 'Verified',
    address: 'Inner ring road junction',
    pincode: '560027',
    city: 'Bangalore',
    state: 'Karnataka',
    images: ['https://upload.wikimedia.org/wikipedia/commons/a/a9/Downed_power_line_and_closed_road_in_Morris_County%2C_NJ_after_a_storm_at_night_02.jpg'],
  },
  {
    title: 'Public toilet locked permanently',
    description:
      'Municipal toilet has been locked for weeks; no alternative facility in the vicinity.',
    category: 'Other',
    priority: 'Medium',
    status: 'Pending',
    address: 'Near bus stop circle',
    pincode: '208001',
    city: 'Kanpur',
    state: 'Uttar Pradesh',
    images: ['https://upload.wikimedia.org/wikipedia/commons/c/c2/Locked_toilet_block_-_geograph.org.uk_-_6901981.jpg'],
  },
];

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected for seed');

    await Issue.deleteMany({});
    await User.deleteMany({});

    const adminPass = await bcrypt.hash('admin123', SALT_ROUNDS);
    const citizenPass = await bcrypt.hash('test123', SALT_ROUNDS);

    await User.create({
      name: 'Admin User',
      email: 'admin@civicpulse.com',
      password: adminPass,
      role: 'admin',
    });

    const citizen = await User.create({
      name: 'Ujaif',
      email: 'ujaif@test.com',
      password: citizenPass,
      role: 'citizen',
    });

    for (const row of issuesData) {
      const { adminNote, ...rest } = row;
      await Issue.create({
        ...rest,
        adminNote: adminNote || '',
        images: row.images || [],
        reportedBy: citizen._id,
        confirmations: [],
        disputes: [],
      });
    }

    console.log('Seed complete.');
    console.log('Admin: admin@civicpulse.com / admin123');
    console.log('Citizen:', citizen.email, '/ test123');
    console.log('Issues created:', issuesData.length);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();
