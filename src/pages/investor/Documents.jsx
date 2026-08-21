import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Badge } from '../../components/ui/badge';
import { Skeleton } from '../../components/ui/skeleton';
import { investmentService } from '../../services';
import { useAuth } from '../../contexts/AuthContext';
import { FileText, Download, Lock, Eye, ExternalLink } from 'lucide-react';

export default function Documents() {
  const { user } = useAuth();
  const [selectedDoc, setSelectedDoc] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['investorDocuments'],
    queryFn: () => investmentService.getInvestments({ page: 1, limit: 100 }),
  });

  const investments = data?.data?.investments || [];

  const allDocuments = investments.flatMap(inv =>
    (inv.project?.documents || []).map(doc => ({
      ...doc,
      projectName: inv.project?.name,
      investmentId: inv._id,
    }))
  );

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Documents</h1>
        <p className="text-gray-600 mt-1">Access your investment documents and agreements</p>
      </div>

      {/* Documents List */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-12 w-12 rounded-lg" />
                    <div>
                      <Skeleton className="h-5 w-48 mb-2" />
                      <Skeleton className="h-4 w-32" />
                    </div>
                  </div>
                  <Skeleton className="h-10 w-24" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : allDocuments.length > 0 ? (
        <div className="space-y-4">
          {allDocuments.map((doc, index) => (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-primary-100 flex items-center justify-center">
                      <FileText className="w-6 h-6 text-primary-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{doc.name}</h3>
                      <p className="text-sm text-gray-500">
                        {doc.projectName} • {doc.type} • {formatFileSize(doc.size)}
                      </p>
                      {doc.requiresAuth && (
                        <Badge variant="secondary" className="mt-1">
                          <Lock className="w-3 h-3 mr-1" />
                          Authorized Access Only
                        </Badge>
                      )}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </Button>
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="p-12 text-center">
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No documents available</h3>
            <p className="text-gray-500">Documents will appear here once you have investments.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
