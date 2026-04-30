import Link from 'next/link';

export default function SamplePage() {
  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-4">Sample Collection</h1>
      <p className="text-gray-600 mb-6">Choose a flow to continue.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Link href="/sample/outward" className="block border rounded-lg p-5 hover:bg-gray-50">
          <div className="text-lg font-semibold mb-1">Sample Outward</div>
          <div className="text-sm text-gray-600">Create a new sample outward receipt</div>
        </Link>
        <Link href="/sample/inward" className="block border rounded-lg p-5 hover:bg-gray-50">
          <div className="text-lg font-semibold mb-1">Sample Inward</div>
          <div className="text-sm text-gray-600">Record received samples against an outward receipt</div>
        </Link>
      </div>
    </div>
  );
}