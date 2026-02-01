import { useState } from 'react';
import { Search, Filter, Download, Eye, Trash2, Clock, MapPin, Phone, Receipt, ChevronRight } from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { useOrders } from '@/hooks/useOrders';
import { formatTimeAgo, Order } from '@/data/vendorData';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const AdminOrderHistory = () => {
  const { orders, loading, deleteOrder } = useOrders();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderToDelete, setOrderToDelete] = useState<Order | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const filteredOrders = orders.filter(
    (order) =>
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusBadge = (status: Order['status']) => {
    const styles = {
      new: 'bg-[#ff4444] text-white',
      preparing: 'bg-yellow-500 text-black',
      ready: 'bg-emerald-500 text-white',
      completed: 'bg-gray-700 text-gray-300',
      cancelled: 'bg-red-900/50 text-red-500 border border-red-500/20',
    };

    return (
      <span className={cn('text-[10px] font-black px-2 py-0.5 rounded italic font-display', styles[status])}>
        {status.toUpperCase()}
      </span>
    );
  };

  const handleViewOrder = (order: Order) => {
    setSelectedOrder(order);
    setIsViewModalOpen(true);
  };

  const handleDeleteClick = (e: React.MouseEvent, order: Order) => {
    e.stopPropagation();
    setOrderToDelete(order);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!orderToDelete) return;
    await deleteOrder(orderToDelete.id);
    setIsDeleteModalOpen(false);
    setOrderToDelete(null);
  };

  const handleExport = () => {
    const csvContent = [
      ['Order', 'Customer', 'Items', 'Total', 'Status', 'Date'],
      ...filteredOrders.map(o => [
        o.orderNumber,
        o.customerName,
        o.items.map(i => `${i.quantity}x ${i.name}`).join('; '),
        o.total.toFixed(2),
        o.status,
        o.createdAt.toLocaleString()
      ])
    ].map(e => e.join(",")).join("\n");

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `Titanz_Orders_${new Date().toLocaleDateString()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Orders exported successfully");
  };

  return (
    <AdminLayout title="Order History">
      {/* Filters */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-8">
        <div className="relative w-full md:flex-1 max-w-md group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 group-focus-within:text-[#ff4444] transition-colors" />
          <Input
            type="text"
            placeholder="Search Name, Order #..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 bg-[#1a1616] border-white/5 h-12 rounded-2xl text-white placeholder-gray-700 focus:ring-2 focus:ring-[#ff4444]/20 transition-all font-bold"
          />
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto">
          <Button variant="outline" className="flex-1 md:flex-none border-white/5 bg-[#1a1616] text-gray-400 hover:bg-white/5 hover:text-white rounded-2xl h-12 px-6 font-black uppercase text-xs tracking-widest">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </Button>
          <Button
            onClick={handleExport}
            variant="outline"
            className="flex-1 md:flex-none border-white/5 bg-[#1a1616] text-gray-400 hover:bg-white/5 hover:text-white rounded-2xl h-12 px-6 font-black uppercase text-xs tracking-widest"
          >
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Desktop View: Table */}
      <div className="hidden md:block bg-[#1a1616] rounded-[32px] border border-white/5 overflow-hidden shadow-2xl">
        <Table>
          <TableHeader className="bg-white/5">
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-gray-500 font-black uppercase text-[10px] tracking-widest pl-8">Order</TableHead>
              <TableHead className="text-gray-500 font-black uppercase text-[10px] tracking-widest">Customer</TableHead>
              <TableHead className="text-gray-500 font-black uppercase text-[10px] tracking-widest">Items</TableHead>
              <TableHead className="text-gray-500 font-black uppercase text-[10px] tracking-widest">Total</TableHead>
              <TableHead className="text-gray-500 font-black uppercase text-[10px] tracking-widest">Status</TableHead>
              <TableHead className="text-gray-500 font-black uppercase text-[10px] tracking-widest">Time</TableHead>
              <TableHead className="text-gray-500 font-black uppercase text-[10px] tracking-widest text-right pr-8">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.map((order) => (
              <TableRow
                key={order.id}
                onClick={() => handleViewOrder(order)}
                className="border-white/5 hover:bg-white/5 cursor-pointer transition-all group"
              >
                <TableCell className="font-display font-black text-white italic pl-8">{order.orderNumber}</TableCell>
                <TableCell className="text-gray-300 font-bold">{order.customerName}</TableCell>
                <TableCell className="text-gray-500 text-xs max-w-[250px] truncate italic">
                  {order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}
                </TableCell>
                <TableCell className="text-[#ff4444] font-black font-display italic">₹{order.total.toFixed(2)}</TableCell>
                <TableCell>{getStatusBadge(order.status)}</TableCell>
                <TableCell className="text-gray-500 text-[10px] font-bold uppercase tracking-tighter">
                  {formatTimeAgo(order.createdAt)}
                </TableCell>
                <TableCell className="pr-8 text-right">
                  <div className="flex items-center justify-end gap-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleViewOrder(order); }}
                      className="p-2 hover:bg-white/10 rounded-xl text-gray-500 hover:text-white transition-all"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteClick(e, order)}
                      className="p-2 hover:bg-red-500/20 rounded-xl text-gray-500 hover:text-red-500 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Mobile View: Cards */}
      <div className="md:hidden space-y-4">
        {filteredOrders.map((order) => (
          <div
            key={order.id}
            onClick={() => handleViewOrder(order)}
            className="bg-[#1a1616] border border-white/5 rounded-[24px] p-5 flex flex-col gap-4 shadow-xl active:scale-[0.98] transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-display font-black text-xl text-white italic">{order.orderNumber}</span>
                {getStatusBadge(order.status)}
              </div>
              <span className="text-gray-600 text-[10px] font-bold uppercase">{formatTimeAgo(order.createdAt)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-300 font-bold">{order.customerName}</span>
              <span className="text-[#ff4444] font-black font-display text-lg italic">₹{order.total.toFixed(2)}</span>
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between">
              <p className="text-gray-500 text-xs italic line-clamp-1 max-w-[70%]">
                {order.items.map((item) => `${item.quantity}× ${item.name}`).join(', ')}
              </p>
              <div className="flex gap-1">
                <button onClick={(e) => handleDeleteClick(e, order)} className="p-2 text-gray-600 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                <ChevronRight className="w-5 h-5 text-gray-700" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredOrders.length === 0 && (
        <div className="text-center py-24">
          <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5">
            <Receipt className="w-8 h-8 text-gray-700" />
          </div>
          <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">No records found in current cache</p>
        </div>
      )}

      {/* --- Order Detail Modal --- */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="bg-[#1a1616] border-white/10 text-white rounded-[40px] p-0 overflow-hidden max-w-lg shadow-2xl">
          {selectedOrder && (
            <div className="flex flex-col">
              <div className="p-8 bg-gradient-to-br from-white/5 to-transparent border-b border-white/5">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#ff4444]/10 rounded-2xl flex items-center justify-center border border-[#ff4444]/20">
                      <Receipt className="w-6 h-6 text-[#ff4444]" />
                    </div>
                    <div>
                      <h2 className="font-display font-black text-2xl italic text-white uppercase leading-none">{selectedOrder.orderNumber}</h2>
                      <p className="text-gray-500 text-[10px] uppercase font-black tracking-widest mt-1">Order Identifier</p>
                    </div>
                  </div>
                  {getStatusBadge(selectedOrder.status)}
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Customer</p>
                    <p className="font-bold text-white flex items-center gap-2"><MapPin className="w-3 h-3 text-[#ff4444]" /> {selectedOrder.customerName}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Placed At</p>
                    <p className="font-bold text-white flex items-center gap-2"><Clock className="w-3 h-3 text-[#ff4444]" /> {selectedOrder.createdAt.toLocaleTimeString()}</p>
                  </div>
                </div>
              </div>

              <div className="p-8 max-h-[40vh] overflow-y-auto">
                <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-4">Cart Breakdown</p>
                <div className="space-y-4">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center font-display font-black text-[#ff4444] text-xs transition-all group-hover:scale-110">
                          {item.quantity}x
                        </div>
                        <div>
                          <p className="font-bold text-sm text-white uppercase italic">{item.name}</p>
                          {item.notes && <p className="text-[10px] text-gray-500 italic mt-0.5">Note: {item.notes}</p>}
                        </div>
                      </div>
                      <p className="font-display font-black text-white italic">₹{(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-8 bg-white/5 border-t border-white/5">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-gray-400 font-bold uppercase text-xs tracking-widest">Grand Total</span>
                  <span className="font-display font-black text-3xl text-white italic tracking-tighter">₹{selectedOrder.total.toFixed(2)}</span>
                </div>
                <Button onClick={() => setIsViewModalOpen(false)} className="w-full bg-[#ff4444] hover:bg-[#ff3333] text-white font-black italic rounded-2xl h-14 uppercase font-display shadow-xl shadow-red-900/20">Close Summary</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* --- Delete Confirmation Modal --- */}
      <Dialog open={isDeleteModalOpen} onOpenChange={setIsDeleteModalOpen}>
        <DialogContent className="bg-[#1a1616] border-white/10 text-white rounded-[32px] p-8 max-w-sm">
          <DialogHeader>
            <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 mx-auto border border-red-500/20">
              <Trash2 className="w-8 h-8 text-red-500" />
            </div>
            <DialogTitle className="text-2xl font-display font-black italic uppercase text-center">Protocol Deletion</DialogTitle>
            <DialogDescription className="text-gray-400 text-center text-sm font-bold mt-2">
              This action will permanently purge order <span className="text-white">#{orderToDelete?.orderNumber}</span> from the central ledger. Continue with archival?
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-4 mt-8">
            <Button variant="outline" onClick={() => setIsDeleteModalOpen(false)} className="flex-1 rounded-2xl h-12 font-black text-gray-500 border-white/5 bg-transparent">ABORT</Button>
            <Button onClick={confirmDelete} className="flex-1 bg-red-500 rounded-2xl h-12 font-black text-white italic uppercase font-display">CONFIRM PURGE</Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminOrderHistory;
