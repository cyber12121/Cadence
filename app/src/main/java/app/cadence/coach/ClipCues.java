package app.cadence.coach;
import java.util.*;
import java.util.regex.*;

final class ClipCues {
    final int start,end;
    final String text;
    ClipCues(int a,int b,String value){start=a;end=b;text=value;}
    private static final String TIME="(?:(\\d{1,2}):)?([0-5]?\\d):([0-5]\\d)[.,](\\d{3})";
    private static final Pattern RANGE=Pattern.compile("^"+TIME+"\\s+-->\\s+"+TIME+"(?:\\s.*)?$");
    private static int time(Matcher m,int i){
        int hours=m.group(i)==null?0:Integer.parseInt(m.group(i));
        return ((hours*60+Integer.parseInt(m.group(i+1)))*60+Integer.parseInt(m.group(i+2)))*1000+Integer.parseInt(m.group(i+3));
    }
    static List<ClipCues> parse(String source){
        ArrayList<ClipCues> out=new ArrayList<>();
        String[] lines=source.replace("\ufeff","").replace("\r","").split("\n");
        for(int i=0;i<lines.length&&out.size()<20000;i++){
            Matcher m=RANGE.matcher(lines[i].trim());if(!m.matches())continue;
            int a=time(m,1),b=time(m,5);
            StringBuilder s=new StringBuilder();
            while(i+1<lines.length&&!lines[i+1].trim().isEmpty()){
                String line=lines[++i].trim();
                if(s.length()<750)s.append(' ').append(line,0,Math.min(750,line.length()));
            }
            String text=s.toString().replaceAll("<[^>]{1,120}>","").replace("&amp;","&")
                .replace("&gt;",">").replace("&lt;","<").replaceAll("\\s+"," ").trim();
            if(a<b&&!text.isEmpty())out.add(new ClipCues(a,b,text.substring(0,Math.min(750,text.length()))));
        }
        out.sort(Comparator.comparingInt(c->c.start));return out;
    }
    static int at(List<ClipCues> rows,int ms){
        int l=0,r=rows.size();
        while(l<r){int mid=(l+r)>>>1;if(rows.get(mid).start<=ms)l=mid+1;else r=mid;}
        return l>0&&ms<rows.get(l-1).end?l-1:-1;
    }
}